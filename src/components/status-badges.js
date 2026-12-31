import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../constants/campus-theme';

export function TypeBadge({ type, compact = false }) {
  const isLost = type === 'Lost';

  return (
    <View
      style={[
        styles.badge,
        compact && styles.badgeCompact,
        {
          backgroundColor: isLost ? COLORS.lostBg : COLORS.foundBg,
          borderColor: isLost ? COLORS.lostBorder : COLORS.foundBorder,
        },
      ]}
    >
      <View
        style={[
          styles.dot,
          { backgroundColor: isLost ? COLORS.lostText : COLORS.foundText },
        ]}
      />
      <Text
        style={[
          styles.text,
          compact && styles.textCompact,
          { color: isLost ? COLORS.lostText : COLORS.foundText },
        ]}
      >
        {type}
      </Text>
    </View>
  );
}

export function ReportStatusBadge({ status, compact = false }) {
  const isReturned = status === 'Returned';

  return (
    <View
      style={[
        styles.badge,
        compact && styles.badgeCompact,
        {
          backgroundColor: isReturned ? COLORS.returnedBg : COLORS.openBg,
          borderColor: isReturned ? COLORS.returnedBorder : COLORS.openBorder,
        },
      ]}
    >
      <Ionicons
        name={isReturned ? 'checkmark-done-outline' : 'radio-button-on-outline'}
        size={compact ? 11 : 12}
        color={isReturned ? COLORS.returnedText : COLORS.openText}
      />
      <Text
        style={[
          styles.text,
          compact && styles.textCompact,
          { color: isReturned ? COLORS.returnedText : COLORS.openText },
        ]}
      >
        {status}
      </Text>
    </View>
  );
}

export function ClaimStatusBadge({ status }) {
  const config =
    status === 'Approved'
      ? {
          bg: COLORS.approvedBg,
          border: COLORS.approvedBorder,
          text: COLORS.approvedText,
          icon: 'checkmark-circle-outline',
        }
      : status === 'Rejected'
        ? {
            bg: COLORS.rejectedBg,
            border: COLORS.rejectedBorder,
            text: COLORS.rejectedText,
            icon: 'close-circle-outline',
          }
        : {
            bg: COLORS.pendingBg,
            border: COLORS.pendingBorder,
            text: COLORS.pendingText,
            icon: 'time-outline',
          };

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: config.bg,
          borderColor: config.border,
        },
      ]}
    >
      <Ionicons name={config.icon} size={12} color={config.text} />
      <Text style={[styles.text, { color: config.text }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  badgeCompact: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  textCompact: {
    fontSize: 10,
  },
});
