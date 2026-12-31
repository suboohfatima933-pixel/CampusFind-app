import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, GRADIENTS, RADIUS, SHADOWS } from '../constants/campus-theme';

export default function SplashScreen() {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={GRADIENTS.brand}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, { paddingTop: insets.top }]}
    >
      <View style={styles.decorCircleTop} />
      <View style={styles.decorCircleBottom} />

      <View style={styles.centerContent}>
        <View style={styles.logoOuter}>
          <View style={styles.logo}>
            <Ionicons name="compass" size={38} color={COLORS.primary} />
          </View>
        </View>

        <Text style={styles.appName}>CampusFind</Text>
        <Text style={styles.tagline}>
          Reuniting students with what matters.
        </Text>
      </View>

      <View
        style={[
          styles.footerWrap,
          { bottom: Math.max(insets.bottom + 26, 44) },
        ]}
      >
        <View style={styles.footerPill}>
          <Text style={styles.footer}>UNIVERSITY LOST & FOUND</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  decorCircleTop: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    top: -80,
    right: -70,
  },
  decorCircleBottom: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(217, 119, 6, 0.14)',
    bottom: -90,
    left: -80,
  },
  centerContent: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  logoOuter: {
    width: 108,
    height: 108,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    width: 84,
    height: 84,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.elevated,
  },
  appName: {
    fontSize: 34,
    fontWeight: '800',
    color: COLORS.textOnPrimary,
    letterSpacing: 0.4,
  },
  tagline: {
    fontSize: 14,
    color: COLORS.textOnPrimaryMuted,
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 21,
  },
  footerWrap: {
    position: 'absolute',
    alignItems: 'center',
  },
  footerPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  footer: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.8,
    color: COLORS.textOnPrimaryMuted,
  },
});
