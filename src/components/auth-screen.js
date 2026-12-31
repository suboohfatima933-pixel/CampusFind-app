import { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/auth-context';
import { validateAuthForm } from '../utils/validation';
import { COLORS, GRADIENTS, RADIUS, SHADOWS } from '../constants/campus-theme';

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const {
    signIn,
    signUp,
    authCallbackError,
    authCallbackMessage,
    clearAuthCallbackNotice,
  } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const clearFieldError = (field) => {
    setAuthError('');
    clearAuthCallbackNotice();
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const switchMode = (loginMode) => {
    if (submitting) {
      return;
    }
    setIsLogin(loginMode);
    setErrors({});
    setAuthError('');
    setAuthMessage('');
    clearAuthCallbackNotice();
  };

  const handleSubmit = async () => {
    if (submitting) {
      return;
    }

    const result = validateAuthForm({ isLogin, name, email, password });

    if (!result.isValid) {
      setErrors(result.errors);
      setAuthError('');
      setAuthMessage('');
      clearAuthCallbackNotice();
      return;
    }

    setErrors({});
    setAuthError('');
    setAuthMessage('');
    clearAuthCallbackNotice();
    Keyboard.dismiss();
    setSubmitting(true);

    try {
      if (isLogin) {
        const response = await signIn({ email, password });

        if (response.error) {
          setAuthError(response.error);
        }
        return;
      }

      const response = await signUp({
        fullName: name,
        email,
        password,
      });

      if (response.error) {
        setAuthError(response.error);
        return;
      }

      if (response.needsConfirmation) {
        setIsLogin(true);
        setPassword('');
        setAuthMessage(response.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={GRADIENTS.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, { paddingTop: Math.max(insets.top + 16, 36) }]}
      >
        <View style={styles.heroDecor} />
        <View style={styles.brandRow}>
          <View style={styles.logo}>
            <Ionicons name="compass" size={26} color={COLORS.primary} />
          </View>
          <View style={styles.brandTextWrap}>
            <Text style={styles.appName}>CampusFind</Text>
            <Text style={styles.tagline}>PUCIT Lost & Found Portal</Text>
          </View>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 24, 34) },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formCard}>
            <Text style={styles.heading}>
              {isLogin ? 'Welcome back' : 'Create your account'}
            </Text>

            <Text style={styles.subtitle}>
              {isLogin
                ? 'Sign in with your university email to continue.'
                : 'Use your @pucit.edu.pk email to join CampusFind.'}
            </Text>

            <View style={styles.switchContainer}>
              <TouchableOpacity
                style={[styles.switchButton, isLogin && styles.activeSwitch]}
                onPress={() => switchMode(true)}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.switchText,
                    isLogin && styles.activeSwitchText,
                  ]}
                >
                  Login
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.switchButton, !isLogin && styles.activeSwitch]}
                onPress={() => switchMode(false)}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.switchText,
                    !isLogin && styles.activeSwitchText,
                  ]}
                >
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>

            {!isLogin ? (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Full Name</Text>
                <View
                  style={[
                    styles.inputRow,
                    errors.name && styles.inputRowError,
                  ]}
                >
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color={COLORS.textMuted}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your full name"
                    placeholderTextColor={COLORS.textMuted}
                    value={name}
                    editable={!submitting}
                    onChangeText={(value) => {
                      setName(value);
                      clearFieldError('name');
                    }}
                    returnKeyType="next"
                  />
                </View>
                {errors.name ? (
                  <Text style={styles.errorText}>{errors.name}</Text>
                ) : null}
              </View>
            ) : null}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>University Email</Text>
              <View
                style={[
                  styles.inputRow,
                  errors.email && styles.inputRowError,
                ]}
              >
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color={COLORS.textMuted}
                />
                <TextInput
                  style={styles.input}
                  placeholder="rollno@pucit.edu.pk"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={email}
                  editable={!submitting}
                  onChangeText={(value) => {
                    setEmail(value);
                    clearFieldError('email');
                  }}
                  returnKeyType="next"
                />
              </View>
              {errors.email ? (
                <Text style={styles.errorText}>{errors.email}</Text>
              ) : null}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <View
                style={[
                  styles.inputRow,
                  errors.password && styles.inputRowError,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={COLORS.textMuted}
                />
                <TextInput
                  style={styles.input}
                  placeholder={
                    isLogin ? 'Enter your password' : 'Minimum 6 characters'
                  }
                  placeholderTextColor={COLORS.textMuted}
                  secureTextEntry={!showPassword}
                  value={password}
                  editable={!submitting}
                  onChangeText={(value) => {
                    setPassword(value);
                    clearFieldError('password');
                  }}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword((current) => !current)}
                  accessibilityLabel={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={19}
                    color={COLORS.textMuted}
                  />
                </TouchableOpacity>
              </View>
              {errors.password ? (
                <Text style={styles.errorText}>{errors.password}</Text>
              ) : null}
            </View>

            {authError || authCallbackError ? (
              <View style={styles.errorBanner}>
                <Ionicons
                  name="alert-circle-outline"
                  size={17}
                  color={COLORS.danger}
                />
                <Text style={styles.errorBannerText}>
                  {authError || authCallbackError}
                </Text>
              </View>
            ) : null}

            {authMessage || authCallbackMessage ? (
              <View style={styles.infoBanner}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={17}
                  color={COLORS.primary}
                />
                <Text style={styles.infoBannerText}>
                  {authMessage || authCallbackMessage}
                </Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={[
                styles.submitButton,
                submitting && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={submitting}
              activeOpacity={0.88}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.submitButtonText}>
                    {isLogin ? 'Sign In' : 'Create Account'}
                  </Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                {isLogin
                  ? "Don't have an account? "
                  : 'Already have an account? '}
              </Text>
              <TouchableOpacity onPress={() => switchMode(!isLogin)}>
                <Text style={styles.footerLink}>
                  {isLogin ? 'Sign Up' : 'Login'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.trustRow}>
            <Ionicons
              name="shield-checkmark-outline"
              size={14}
              color={COLORS.textMuted}
            />
            <Text style={styles.bottomText}>
              Restricted to verified @pucit.edu.pk accounts
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  hero: {
    paddingHorizontal: 24,
    paddingBottom: 26,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  heroDecor: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(217, 119, 6, 0.16)',
    top: -45,
    right: -45,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  logo: {
    width: 54,
    height: 54,
    borderRadius: 17,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  brandTextWrap: {
    flex: 1,
  },
  appName: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textOnPrimary,
    letterSpacing: 0.2,
  },
  tagline: {
    fontSize: 13,
    color: COLORS.textOnPrimaryMuted,
    marginTop: 2,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  formCard: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.elevated,
  },
  heading: {
    fontSize: 23,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 19,
  },
  switchContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  switchButton: {
    flex: 1,
    paddingVertical: 11,
    alignItems: 'center',
    borderRadius: RADIUS.sm,
  },
  activeSwitch: {
    backgroundColor: COLORS.surface,
    ...SHADOWS.card,
  },
  switchText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  activeSwitchText: {
    color: COLORS.primary,
    fontWeight: '800',
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 7,
    letterSpacing: 0.2,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 50,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    backgroundColor: COLORS.background,
  },
  inputRowError: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerSoft,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 11,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    marginTop: 6,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.dangerSoft,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  errorBannerText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: 12,
    lineHeight: 18,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primaryBorder,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  infoBannerText: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 12,
    lineHeight: 18,
  },
  submitButton: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.primary,
    minHeight: 52,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
    ...SHADOWS.card,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: COLORS.textOnPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  footerLink: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 22,
  },
  bottomText: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
});
