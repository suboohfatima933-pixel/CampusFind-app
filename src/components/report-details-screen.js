
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getCategoryIcon } from '../utils/item-helpers';

export default function ReportDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const report = {
    id: params.id || '',
    name: params.name || 'Unknown Item',
    category: params.category || 'Other',
    location: params.location || 'Not specified',
    date: params.date || 'Not specified',
    type: params.type || 'Lost',
    description: params.description || 'No description available.',
    status: params.status || 'Open',
    isOwner: params.isOwner === 'true',
  };

  const showClaimButton =
    report.type === 'Found' && !report.isOwner;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  const handleClaim = () => {
    Alert.alert(
      'Claim Item',
      'Claim request functionality will be connected next.'
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 18 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Report Details</Text>
          <Text style={styles.headerSubtitle}>
            Complete item information
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 35) },
        ]}
      >
        <View style={styles.mainCard}>
          <View style={styles.topRow}>
            <View style={styles.itemIcon}>
              <Text style={styles.itemIconText}>
                {getCategoryIcon(report.category)}
              </Text>
            </View>

            <View style={styles.badges}>
              <View
                style={[
                  styles.typeBadge,
                  report.type === 'Lost'
                    ? styles.lostBadge
                    : styles.foundBadge,
                ]}
              >
                <Text
                  style={[
                    styles.typeText,
                    report.type === 'Lost'
                      ? styles.lostText
                      : styles.foundText,
                  ]}
                >
                  {report.type}
                </Text>
              </View>

              <View
                style={[
                  styles.statusBadge,
                  report.status === 'Returned'
                    ? styles.returnedBadge
                    : styles.openBadge,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    report.status === 'Returned'
                      ? styles.returnedText
                      : styles.openText,
                  ]}
                >
                  {report.status}
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.itemName}>{report.name}</Text>
          <Text style={styles.categoryText}>{report.category}</Text>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>
            {report.description}
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Report Information</Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Report Type</Text>
            <Text style={styles.infoValue}>{report.type}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Category</Text>
            <Text style={styles.infoValue}>{report.category}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Location</Text>
            <Text style={styles.infoValue}>{report.location}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Date</Text>
            <Text style={styles.infoValue}>{report.date}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Status</Text>
            <Text style={styles.infoValue}>{report.status}</Text>
          </View>
        </View>

        {showClaimButton && (
          <TouchableOpacity
            style={styles.claimButton}
            onPress={handleClaim}
            activeOpacity={0.85}
          >
            <Text style={styles.claimButtonText}>Claim Item</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.footerText}>
          CampusFind · University Lost & Found
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  header: {
    backgroundColor: '#1E3A8A',
    paddingBottom: 28,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTextContainer: {
    flex: 1,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  backText: {
    color: '#1E3A8A',
    fontSize: 32,
    lineHeight: 36,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: '#DBEAFE',
    fontSize: 12,
    marginTop: 5,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 35,
  },
  mainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemIcon: {
    width: 58,
    height: 58,
    borderRadius: 16,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemIconText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E3A8A',
  },
  badges: {
    alignItems: 'flex-end',
    gap: 8,
  },
  typeBadge: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
  },
  lostBadge: {
    backgroundColor: '#FEE2E2',
  },
  foundBadge: {
    backgroundColor: '#DCFCE7',
  },
  typeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  lostText: {
    color: '#B91C1C',
  },
  foundText: {
    color: '#15803D',
  },
  statusBadge: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
  },
  openBadge: {
    backgroundColor: '#DBEAFE',
  },
  returnedBadge: {
    backgroundColor: '#DCFCE7',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  openText: {
    color: '#1E3A8A',
  },
  returnedText: {
    color: '#15803D',
  },
  itemName: {
    color: '#172554',
    fontSize: 23,
    fontWeight: '800',
    marginTop: 20,
  },
  categoryText: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 20,
  },
  sectionTitle: {
    color: '#172554',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 13,
  },
  description: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 23,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginTop: 17,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 12,
  },
  infoLabel: {
    color: '#64748B',
    fontSize: 13,
  },
  infoValue: {
    color: '#172554',
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'right',
  },
  claimButton: {
    backgroundColor: '#1E3A8A',
    minHeight: 54,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  claimButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  footerText: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 25,
  },
});
