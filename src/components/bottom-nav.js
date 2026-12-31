import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useClaims } from '../context/claims-context';

const NAV_ITEMS = [
  { key: 'home', label: 'Home', icon: '⌂', route: '/home' },
  { key: 'my-reports', label: 'My Reports', icon: '▤', route: '/my-reports' },
  { key: 'claims', label: 'Claims', icon: '♧', route: '/claims' },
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
        styles.bottomNav,
        { paddingBottom: Math.max(insets.bottom, 6) },
      ]}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = item.key === activeRoute;

        return (
          <TouchableOpacity
            key={item.key}
            style={styles.navItem}
            onPress={() => handlePress(item)}
            activeOpacity={0.75}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <View style={styles.iconContainer}>
              <Text style={[styles.navIcon, isActive && styles.activeNavIcon]}>
                {item.icon}
              </Text>
              {item.key === 'claims' && pendingClaimsCount > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {pendingClaimsCount > 9 ? '9+' : pendingClaimsCount}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text style={[styles.navText, isActive && styles.activeNavText]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    minHeight: 65,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  iconContainer: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -12,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  navIcon: {
    color: '#94A3B8',
    fontSize: 22,
  },
  activeNavIcon: {
    color: '#1E3A8A',
  },
  navText: {
    color: '#94A3B8',
    fontSize: 10,
    marginTop: 3,
  },
  activeNavText: {
    color: '#1E3A8A',
    fontWeight: '800',
  },
});
