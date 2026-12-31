
import { useState } from "react";
import { useRouter } from "expo-router";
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
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../context/auth-context";
import { validateAuthForm } from "../utils/validation";

export default function AuthScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signIn, signUp } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const clearFieldError = (field) => {
    setAuthError("");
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
    setAuthError("");
    setAuthMessage("");
  };

  const handleSubmit = async () => {
    if (submitting) {
      return;
    }

    const result = validateAuthForm({ isLogin, name, email, password });

    if (!result.isValid) {
      setErrors(result.errors);
      setAuthError("");
      setAuthMessage("");
      return;
    }

    setErrors({});
    setAuthError("");
    setAuthMessage("");
    Keyboard.dismiss();
    setSubmitting(true);

    try {
      if (isLogin) {
        const response = await signIn({ email, password });

        if (response.error) {
          setAuthError(response.error);
          return;
        }

        router.replace("/home");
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
        setPassword("");
        setAuthMessage(response.message);
        return;
      }

      if (response.session) {
        router.replace("/home");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top + 20, 35),
            paddingBottom: Math.max(insets.bottom + 20, 35),
          },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>CF</Text>
          </View>

          <Text style={styles.appName}>CampusFind</Text>
          <Text style={styles.tagline}>Lost something? Find it here.</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.heading}>
            {isLogin ? "Welcome Back!" : "Create Account"}
          </Text>

          <Text style={styles.subtitle}>
            {isLogin
              ? "Sign in to continue to CampusFind"
              : "Join your campus lost and found community"}
          </Text>

          <View style={styles.switchContainer}>
            <TouchableOpacity
              style={[styles.switchButton, isLogin && styles.activeSwitch]}
              onPress={() => switchMode(true)}
            >
              <Text
                style={[styles.switchText, isLogin && styles.activeSwitchText]}
              >
                Login
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.switchButton, !isLogin && styles.activeSwitch]}
              onPress={() => switchMode(false)}
            >
              <Text
                style={[styles.switchText, !isLogin && styles.activeSwitchText]}
              >
                Sign Up
              </Text>
            </TouchableOpacity>
          </View>

          {!isLogin && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="Enter your full name"
                placeholderTextColor="#94A3B8"
                value={name}
                onChangeText={(value) => {
                  setName(value);
                  clearFieldError("name");
                }}
                returnKeyType="next"
              />
              {errors.name ? (
                <Text style={styles.errorText}>{errors.name}</Text>
              ) : null}
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={[styles.input, errors.email && styles.inputError]}
              placeholder="Enter your @pucit.edu.pk email"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                clearFieldError("email");
              }}
              returnKeyType="next"
            />
            {errors.email ? (
              <Text style={styles.errorText}>{errors.email}</Text>
            ) : null}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={[styles.input, errors.password && styles.inputError]}
              placeholder={
                isLogin ? "Enter your password" : "Create a password (min. 6 chars)"
              }
              placeholderTextColor="#94A3B8"
              secureTextEntry
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                clearFieldError("password");
              }}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
            {errors.password ? (
              <Text style={styles.errorText}>{errors.password}</Text>
            ) : null}
          </View>

          {authError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{authError}</Text>
            </View>
          ) : null}

          {authMessage ? (
            <View style={styles.infoBanner}>
              <Text style={styles.infoBannerText}>{authMessage}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[
              styles.submitButton,
              submitting && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>
                {isLogin ? "Login" : "Create Account"}
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {isLogin
                ? "Don't have an account? "
                : "Already have an account? "}
            </Text>

            <TouchableOpacity onPress={() => switchMode(!isLogin)}>
              <Text style={styles.footerLink}>
                {isLogin ? "Sign Up" : "Login"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.bottomText}>
          CampusFind · University Lost & Found
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 35,
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  logo: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: "#1E3A8A",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  logoText: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "800",
  },
  appName: {
    fontSize: 30,
    fontWeight: "800",
    color: "#172554",
  },
  tagline: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 7,
  },
  formContainer: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  heading: {
    fontSize: 25,
    fontWeight: "800",
    color: "#172554",
  },
  subtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 7,
    marginBottom: 23,
  },
  switchContainer: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  switchButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 9,
  },
  activeSwitch: {
    backgroundColor: "#1E3A8A",
  },
  switchText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  activeSwitchText: {
    color: "#FFFFFF",
  },
  inputGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 9,
  },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 11,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: "#172554",
    backgroundColor: "#FFFFFF",
  },
  inputError: {
    borderColor: "#DC2626",
  },
  errorText: {
    color: "#DC2626",
    fontSize: 12,
    marginTop: 6,
  },
  errorBanner: {
    backgroundColor: "#FEE2E2",
    borderColor: "#FCA5A5",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  errorBannerText: {
    color: "#B91C1C",
    fontSize: 12,
    lineHeight: 18,
  },
  infoBanner: {
    backgroundColor: "#DBEAFE",
    borderColor: "#93C5FD",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  infoBannerText: {
    color: "#1E3A8A",
    fontSize: 12,
    lineHeight: 18,
  },
  submitButton: {
    backgroundColor: "#1E3A8A",
    minHeight: 54,
    paddingVertical: 12,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 23,
  },
  footerText: {
    fontSize: 13,
    color: "#64748B",
  },
  footerLink: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1E3A8A",
  },
  bottomText: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 25,
  },
});
