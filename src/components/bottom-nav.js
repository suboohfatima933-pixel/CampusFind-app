import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useClaims } from '../context/claims-context';
import { COLORS, RADIUS, SHADOWS } from '../constants/campus-theme';

const NAV_ITEMS = [
  {
    key: 'home',
    label: 'Home',
    icon: 'compass-outline',
    activeIcon: 'compass',
    route: '/home',
  },
  {
    key: 'my-reports',
    label: 'My Reports',
    icon: 'document-text-outline',
    activeIcon: 'document-text',
    route: '/my-reports',
  },
  {
    key: 'claims',
    label: 'Claims',
    icon: 'shield-checkmark-outline',
    activeIcon: 'shield-checkmark',
    route: '/claims',
  },
];

export default function BottomNav({ activeRoute }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { claims } = useClaims();

  const pendingClaimsCount = claims.filter(
    (claim) => claim.isIncoming && claim.status === 'Pending'
  ).length;

  const handlePress = (item) => {
    if (item.key === activeRoute) {
      return;
    }
    router.replace(item.route);
  };

  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, 8) },
      ]}
    >
      <View style={styles.bar}>
        {NAV_ITEMS.map((item) => {
          const isActive = item.key === activeRoute;

          return (
            <TouchableOpacity
              key={item.key}
              style={[styles.navItem, isActive && styles.navItemActive]}
              onPress={() => handlePress(item)}
              activeOpacity={0.78}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <View style={styles.iconContainer}>
                <Ionicons
                  name={isActive ? item.activeIcon : item.icon}
                  size={21}
                  color={isActive ? COLORS.primary : COLORS.textMuted}
                />
                {item.key === 'claims' && pendingClaimsCount > 0 ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {pendingClaimsCount > 9 ? '9+' : pendingClaimsCount}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text
                style={[styles.navText, isActive && styles.activeNavText]}
                numberOfLines={1}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
    paddingHorizontal: 14,
    ...SHADOWS.card,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  navItem: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: RADIUS.md,
  },
  navItemActive: {
    backgroundColor: COLORS.primarySoft,
  },
  iconContainer: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -12,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: COLORS.accent,
    borderWidth: 1.5,
    borderColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  navText: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 3,
  },
  activeNavText: {
    color: COLORS.primary,
    fontWeight: '800',
  },
});
