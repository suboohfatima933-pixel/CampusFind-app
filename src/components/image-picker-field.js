import React, { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../constants/campus-theme';
import { pickImageFromGallery } from '../utils/image-helpers';

export default function ImagePickerField({
  label = 'Photo',
  helperText = 'Optional · JPG, PNG, or WebP up to 5 MB',
  image,
  onChange,
  disabled = false,
  uploading = false,
  compact = false,
}) {
  const [pickerError, setPickerError] = useState('');
  const [opening, setOpening] = useState(false);

  const handlePick = async () => {
    if (disabled || uploading || opening) {
      return;
    }

    setPickerError('');
    setOpening(true);
    try {
      const result = await pickImageFromGallery();
      if (result.error) {
        setPickerError(result.error);
        return;
      }
      if (!result.canceled && result.image) {
        onChange(result.image);
      }
    } finally {
      setOpening(false);
    }
  };

  const handleRemove = () => {
    if (disabled || uploading) {
      return;
    }
    setPickerError('');
    onChange(null);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.optionalPill}>
          <Text style={styles.optionalText}>Optional</Text>
        </View>
      </View>

      {image?.uri ? (
        <View style={[styles.previewCard, compact && styles.previewCardCompact]}>
          <Image
            source={{ uri: image.uri }}
            style={[styles.previewImage, compact && styles.previewImageCompact]}
            contentFit="cover"
            transition={180}
          />

          {uploading ? (
            <View style={styles.uploadOverlay}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={styles.uploadOverlayText}>Uploading photo...</Text>
            </View>
          ) : null}

          <View style={styles.previewActions}>
            <TouchableOpacity
              style={[styles.actionChip, disabled && styles.disabled]}
              onPress={handlePick}
              disabled={disabled || uploading || opening}
              activeOpacity={0.8}
            >
              <Ionicons name="swap-horizontal-outline" size={14} color={COLORS.primary} />
              <Text style={styles.actionChipText}>Replace</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionChip, styles.removeChip, disabled && styles.disabled]}
              onPress={handleRemove}
              disabled={disabled || uploading}
              activeOpacity={0.8}
            >
              <Ionicons name="trash-outline" size={14} color={COLORS.danger} />
              <Text style={styles.removeChipText}>Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          style={[
            styles.emptyDropzone,
            compact && styles.emptyDropzoneCompact,
            (disabled || uploading) && styles.disabled,
          ]}
          onPress={handlePick}
          disabled={disabled || uploading || opening}
          activeOpacity={0.8}
        >
          <View style={styles.iconCircle}>
            {opening ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <Ionicons name="image-outline" size={compact ? 20 : 24} color={COLORS.primary} />
            )}
          </View>
          <Text style={styles.dropzoneTitle}>
            {opening ? 'Opening gallery...' : 'Choose a photo from gallery'}
          </Text>
          <Text style={styles.dropzoneHint}>{helperText}</Text>
        </TouchableOpacity>
      )}

      {pickerError ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle-outline" size={14} color={COLORS.danger} />
          <Text style={styles.errorText}>{pickerError}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 18,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  optionalPill: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionalText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '600',
  },
  emptyDropzone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.md,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  emptyDropzoneCompact: {
    paddingVertical: 14,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  dropzoneTitle: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  dropzoneHint: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  previewCard: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceAlt,
  },
  previewCardCompact: {
    borderRadius: RADIUS.sm,
  },
  previewImage: {
    width: '100%',
    height: 190,
    backgroundColor: COLORS.surfaceAlt,
  },
  previewImageCompact: {
    height: 140,
  },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    bottom: 48,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  uploadOverlayText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  previewActions: {
    flexDirection: 'row',
    gap: 8,
    padding: 10,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  actionChipText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  removeChip: {
    backgroundColor: COLORS.dangerSoft,
    borderColor: COLORS.dangerBorder,
  },
  removeChipText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.6,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: 7,
  },
  errorText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: 12,
    lineHeight: 17,
  },
});
