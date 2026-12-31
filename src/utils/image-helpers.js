import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../lib/supabase';

export const STORAGE_BUCKET = 'campusfind-images';
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const EXT_TO_MIME = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

const BASE64_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function base64ToArrayBuffer(base64) {
  const clean = String(base64 || '')
    .replace(/^data:[^;]+;base64,/, '')
    .replace(/[\r\n\s]/g, '');

  if (!clean) {
    return new ArrayBuffer(0);
  }

  const len = clean.length;
  let padding = 0;
  if (clean.endsWith('==')) {
    padding = 2;
  } else if (clean.endsWith('=')) {
    padding = 1;
  }

  const byteLength = Math.floor((len * 3) / 4) - padding;
  const bytes = new Uint8Array(Math.max(byteLength, 0));

  let index = 0;
  for (let i = 0; i < len; i += 4) {
    const c1 = BASE64_CHARS.indexOf(clean[i]);
    const c2 = BASE64_CHARS.indexOf(clean[i + 1]);
    const c3 = clean[i + 2] === '=' ? 0 : BASE64_CHARS.indexOf(clean[i + 2]);
    const c4 = clean[i + 3] === '=' ? 0 : BASE64_CHARS.indexOf(clean[i + 3]);

    if (c1 < 0 || c2 < 0 || c3 < 0 || c4 < 0) {
      throw new Error('Could not read the selected image data.');
    }

    const triple = (c1 << 18) | (c2 << 12) | (c3 << 6) | c4;
    if (index < byteLength) bytes[index++] = (triple >> 16) & 255;
    if (index < byteLength) bytes[index++] = (triple >> 8) & 255;
    if (index < byteLength) bytes[index++] = triple & 255;
  }

  return bytes.buffer;
}

export function resolveImageMeta(asset) {
  const rawUri = String(asset?.uri || '').split('?')[0];
  const rawExt = rawUri.includes('.')
    ? rawUri.split('.').pop().toLowerCase()
    : '';
  const rawMime = String(asset?.mimeType || '').toLowerCase();

  let mimeType = ALLOWED_MIME_TYPES.includes(rawMime)
    ? rawMime
    : EXT_TO_MIME[rawExt] || '';

  if (rawMime === 'image/jpg') {
    mimeType = 'image/jpeg';
  }

  if (!mimeType || !ALLOWED_MIME_TYPES.includes(mimeType)) {
    return {
      error: 'Please select a JPG, PNG, or WebP image.',
    };
  }

  const extension = MIME_TO_EXT[mimeType] || 'jpg';
  return { mimeType, extension, error: '' };
}

export function buildStorageImagePath(folder, userId, extension) {
  const safeFolder = folder === 'claims' ? 'claims' : 'reports';
  const safeExt = ['jpg', 'png', 'webp'].includes(extension)
    ? extension
    : 'jpg';
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${safeExt}`;
  return `${safeFolder}/${userId}/${uniqueName}`;
}

export async function pickImageFromGallery() {
  try {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      return {
        image: null,
        canceled: false,
        error:
          'Photo library permission is required to attach an image. You can enable it in your device settings.',
      };
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
      base64: true,
      exif: false,
    });

    if (result.canceled || !result.assets?.length) {
      return { image: null, canceled: true, error: '' };
    }

    const asset = result.assets[0];
    const meta = resolveImageMeta(asset);
    if (meta.error) {
      return { image: null, canceled: false, error: meta.error };
    }

    if (asset.fileSize && asset.fileSize > MAX_IMAGE_BYTES) {
      return {
        image: null,
        canceled: false,
        error: 'Image is too large. Please choose an image under 5 MB.',
      };
    }

    if (!asset.base64) {
      return {
        image: null,
        canceled: false,
        error: 'Could not read the selected image. Please try another photo.',
      };
    }

    const estimatedBytes = Math.floor((asset.base64.length * 3) / 4);
    if (estimatedBytes > MAX_IMAGE_BYTES) {
      return {
        image: null,
        canceled: false,
        error: 'Image is too large. Please choose an image under 5 MB.',
      };
    }

    return {
      image: {
        uri: asset.uri,
        base64: asset.base64,
        mimeType: meta.mimeType,
        extension: meta.extension,
        fileSize: asset.fileSize || estimatedBytes,
      },
      canceled: false,
      error: '',
    };
  } catch {
    return {
      image: null,
      canceled: false,
      error: 'Could not open your photo gallery. Please try again.',
    };
  }
}

export function formatStorageError(error, fallbackMessage) {
  const message = error?.message || fallbackMessage;
  const normalized = message.toLowerCase();

  if (normalized.includes('bucket not found')) {
    return 'Storage bucket is not set up yet. Please run the SQL migration in Supabase Dashboard.';
  }

  if (normalized.includes('row-level security') || normalized.includes('not authorized')) {
    return 'You do not have permission to upload this image.';
  }

  if (normalized.includes('payload too large') || normalized.includes('exceeded the maximum')) {
    return 'Image exceeds the 5 MB upload limit.';
  }

  if (normalized.includes('network') || normalized.includes('fetch')) {
    return 'Image upload failed. Check your internet connection and try again.';
  }

  return message;
}

export async function uploadImageToStorage({ folder, userId, image }) {
  if (!supabase) {
    return { path: null, error: 'Supabase is not configured. Check your .env file.' };
  }

  if (!userId || !image?.base64) {
    return { path: null, error: 'Missing image data for upload.' };
  }

  try {
    const arrayBuffer = base64ToArrayBuffer(image.base64);

    if (arrayBuffer.byteLength === 0) {
      return { path: null, error: 'Selected image appears to be empty.' };
    }

    if (arrayBuffer.byteLength > MAX_IMAGE_BYTES) {
      return {
        path: null,
        error: 'Image exceeds the 5 MB upload limit.',
      };
    }

    const path = buildStorageImagePath(folder, userId, image.extension);

    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(path, arrayBuffer, {
        contentType: image.mimeType || 'image/jpeg',
        upsert: false,
      });

    if (error) {
      return {
        path: null,
        error: formatStorageError(error, 'Could not upload image. Please try again.'),
      };
    }

    return { path, error: '' };
  } catch (err) {
    return {
      path: null,
      error: formatStorageError(err, 'Could not upload image. Please try again.'),
    };
  }
}

export async function removeStorageImage(path) {
  if (!supabase || !path) {
    return;
  }

  try {
    await supabase.storage.from(STORAGE_BUCKET).remove([path]);
  } catch {
    // Best-effort cleanup only.
  }
}

export async function getSignedImageUrls(paths, expiresInSeconds = 3600) {
  const uniquePaths = Array.from(
    new Set((paths || []).filter((item) => typeof item === 'string' && item.trim()))
  );

  if (!supabase || uniquePaths.length === 0) {
    return {};
  }

  try {
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUrls(uniquePaths, expiresInSeconds);

    if (error || !Array.isArray(data)) {
      return {};
    }

    const urlMap = {};
    data.forEach((entry) => {
      if (entry?.path && entry?.signedUrl && !entry.error) {
        urlMap[entry.path] = entry.signedUrl;
      }
    });

    return urlMap;
  } catch {
    return {};
  }
}
