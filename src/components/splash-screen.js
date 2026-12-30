
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SplashScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.logo}>
        <Text style={styles.logoText}>CF</Text>
      </View>

      <Text style={styles.appName}>CampusFind</Text>

      <Text style={styles.tagline}>
        Lost something? Find it here.
      </Text>

      <Text
        style={[
          styles.footer,
          { bottom: Math.max(insets.bottom + 24, 40) },
        ]}
      >
        UNIVERSITY LOST & FOUND
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E3A8A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 92,
    height: 92,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 22,
  },
  logoText: {
    fontSize: 34,
    fontWeight: '800',
    color: '#1E3A8A',
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: 14,
    color: '#DBEAFE',
    marginTop: 10,
  },
  footer: {
    position: 'absolute',
    bottom: 55,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#BFDBFE',
  },
});
