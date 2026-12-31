import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

export const AUTH_CALLBACK_PATH = 'auth/callback';

export function getAuthRedirectUrl() {
  if (
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    window.location?.origin
  ) {
    return `${window.location.origin}/${AUTH_CALLBACK_PATH}`;
  }

  return Linking.createURL(AUTH_CALLBACK_PATH);
}

const decodeParam = (value) => {
  try {
    return decodeURIComponent(String(value).replace(/\+/g, ' '));
  } catch {
    return String(value);
  }
};

const parseParamString = (raw) => {
  const params = {};

  if (!raw) {
    return params;
  }

  raw
    .split('&')
    .filter(Boolean)
    .forEach((pair) => {
      const separatorIndex = pair.indexOf('=');
      if (separatorIndex === -1) {
        const key = decodeParam(pair);
        if (key) {
          params[key] = '';
        }
        return;
      }

      const key = decodeParam(pair.slice(0, separatorIndex));
      const value = decodeParam(pair.slice(separatorIndex + 1));

      if (key) {
        params[key] = value;
      }
    });

  return params;
};

export function parseAuthCallbackUrl(url) {
  const emptyResult = {
    isAuthCallback: false,
    accessToken: '',
    refreshToken: '',
    code: '',
    type: '',
    error: '',
    errorCode: '',
    errorDescription: '',
  };

  if (!url || typeof url !== 'string') {
    return emptyResult;
  }

  const hashIndex = url.indexOf('#');
  const beforeHash = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const hashPart = hashIndex === -1 ? '' : url.slice(hashIndex + 1);

  const queryIndex = beforeHash.indexOf('?');
  const queryPart = queryIndex === -1 ? '' : beforeHash.slice(queryIndex + 1);

  const queryParams = parseParamString(queryPart);
  const hashParams = parseParamString(hashPart);

  const merged = {
    ...queryParams,
    ...hashParams,
  };

  const accessToken = merged.access_token || '';
  const refreshToken = merged.refresh_token || '';
  const code = merged.code || '';
  const type = merged.type || '';
  const error = merged.error || '';
  const errorCode = merged.error_code || '';
  const errorDescription = merged.error_description || '';

  const hasAuthParams = Boolean(
    accessToken || refreshToken || code || error || errorCode || errorDescription
  );

  return {
    isAuthCallback: hasAuthParams,
    accessToken,
    refreshToken,
    code,
    type,
    error,
    errorCode,
    errorDescription,
  };
}
