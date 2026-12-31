import React from 'react';
import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/auth-context';
import { COLORS, GRADIENTS, SHADOWS } from '../../constants/campus-theme';

export default function AuthCallbackScreen() {
  const insets = useSafeAreaInsets();
  const { session, isLoading, isHandlingAuthLink } = useAuth();

  if (isLoading || isHandlingAuthLink) {
    return (
      <LinearGradient
        colors={GRADIENTS.brand}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.container, { paddingTop: insets.top }]}
      >
        <View style={styles.logo}>
          <Ionicons name="compass" size={34} color={COLORS.primary} />
        </View>

        <ActivityIndicator size="large" color="#FFFFFF" />
        <Text style={styles.title}>Confirming your email...</Text>
        <Text style={styles.subtitle}>
          Please wait while CampusFind finishes verifying your account.
        </Text>
      </LinearGradient>
    );
  }

  if (session) {
    return <Redirect href="/home" />;
  }

  return <Redirect href="/" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  logo: {
    width: 78,
    height: 78,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    ...SHADOWS.elevated,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textOnPrimary,
    marginTop: 18,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textOnPrimaryMuted,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
});
