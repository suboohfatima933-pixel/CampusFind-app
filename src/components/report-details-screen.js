import React, { useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReports } from '../context/reports-context';
import { getCategoryIcon } from '../utils/item-helpers';

export default function ReportDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const { reports, isLoading, markReturned, deleteReport } = useReports();

  const [busyAction, setBusyAction] = useState('');

  const reportId = Array.isArray(params.id) ? params.id[0] : params.id;
  const liveReport = reportId
    ? reports.find((item) => item.id === reportId)
    : null;

  const hasFallbackParams = Boolean(params.name);
  const report =
    liveReport ||
    (!reportId && hasFallbackParams
      ? {
          id: '',
          name: params.name || 'Unknown Item',
          category: params.category || 'Other',
          location: params.location || 'Not specified',
          date: params.date || 'Not specified',
          type: params.type || 'Lost',
          description: params.description || 'No description available.',
          status: params.status || 'Open',
          ownerName: 'Student',
          isOwner: params.isOwner === 'true',
        }
      : null);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  const handleMarkReturned = () => {
    if (!report?.id || busyAction) {
      return;
    }

    Alert.alert(
      'Mark as Returned',
      `Mark "${report.name}" as returned?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Mark Returned',
          onPress: async () => {
            setBusyAction('return');
            try {
              const response = await markReturned(report.id);
              if (response?.error) {
                Alert.alert('Update Failed', response.error);
              }
            } finally {
              setBusyAction('');
            }
          },
        },
      ]
    );
  };

  const handleDelete = () => {
    if (!report?.id || busyAction) {
      return;
    }

    Alert.alert(
      'Delete Report',
      `Are you sure you want to delete "${report.name}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setBusyAction('delete');
            try {
              const response = await deleteReport(report.id);
              if (response?.error) {
                Alert.alert('Delete Failed', response.error);
                return;
              }
              handleBack();
            } finally {
              setBusyAction('');
            }
          },
        },
      ]
    );
  };

  const handleClaim = () => {
    Alert.alert(
      'Claim Item',
      'Claim request submission will be connected in the next milestone.'
    );
  };

  const showClaimButton = Boolean(
    report &&
      report.type === 'Found' &&
      !report.isOwner &&
      report.status === 'Open'
  );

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
        {isLoading && !report ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color="#1E3A8A" />
            <Text style={styles.stateText}>Loading report details...</Text>
          </View>
        ) : !report ? (
          <View style={styles.stateCard}>
            <Text style={styles.missingTitle}>Report Not Found</Text>
            <Text style={styles.missingText}>
              This report may have been deleted or is no longer available.
            </Text>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleBack}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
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

              {report.ownerName ? (
                <View style={[styles.infoRow, styles.lastInfoRow]}>
                  <Text style={styles.infoLabel}>Posted By</Text>
                  <Text style={styles.infoValue}>
                    {report.isOwner ? 'You' : report.ownerName}
                  </Text>
                </View>
              ) : null}
            </View>

            {report.isOwner && report.id ? (
              <View style={styles.ownerActions}>
                {report.status === 'Open' ? (
                  <TouchableOpacity
                    style={[
                      styles.primaryButton,
                      busyAction && styles.disabledButton,
                    ]}
                    onPress={handleMarkReturned}
                    disabled={Boolean(busyAction)}
                    activeOpacity={0.85}
                  >
                    {busyAction === 'return' ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.primaryButtonText}>
                        Mark Returned
                      </Text>
                    )}
                  </TouchableOpacity>
                ) : (
                  <View style={styles.returnedBanner}>
                    <Text style={styles.returnedBannerText}>
                      This item has been marked as returned.
                    </Text>
                  </View>
                )}

                <TouchableOpacity
                  style={[
                    styles.deleteButton,
                    busyAction && styles.disabledButton,
                  ]}
                  onPress={handleDelete}
                  disabled={Boolean(busyAction)}
                  activeOpacity={0.85}
                >
                  {busyAction === 'delete' ? (
                    <ActivityIndicator color="#B91C1C" />
                  ) : (
                    <Text style={styles.deleteButtonText}>Delete Report</Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : null}

            {showClaimButton ? (
              <TouchableOpacity
                style={styles.claimButton}
                onPress={handleClaim}
                activeOpacity={0.85}
              >
                <Text style={styles.claimButtonText}>Claim Item</Text>
              </TouchableOpacity>
            ) : null}

            {!report.isOwner &&
            report.type === 'Found' &&
            report.status === 'Returned' ? (
              <View style={styles.returnedBanner}>
                <Text style={styles.returnedBannerText}>
                  This found item has already been returned.
                </Text>
              </View>
            ) : null}
          </>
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
  stateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stateText: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 12,
  },
  missingTitle: {
    color: '#172554',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
  },
  missingText: {
    color: '#64748B',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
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
  lastInfoRow: {
    borderBottomWidth: 0,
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
  ownerActions: {
    marginTop: 20,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#1E3A8A',
    minHeight: 54,
    paddingHorizontal: 24,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  deleteButton: {
    backgroundColor: '#FEE2E2',
    minHeight: 52,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#B91C1C',
    fontSize: 14,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.65,
  },
  returnedBanner: {
    backgroundColor: '#DCFCE7',
    borderRadius: 13,
    paddingVertical: 13,
    paddingHorizontal: 16,
    marginTop: 16,
    alignItems: 'center',
  },
  returnedBannerText: {
    color: '#15803D',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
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
