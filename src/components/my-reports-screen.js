import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useClaims } from '../context/claims-context';
import { useReports } from '../context/reports-context';
import BottomNav from './bottom-nav';
import { ReportStatusBadge, TypeBadge } from './status-badges';
import {
  COLORS,
  GRADIENTS,
  RADIUS,
  SHADOWS,
  getCategoryIonicon,
} from '../constants/campus-theme';

export default function MyReportsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [busyReportId, setBusyReportId] = useState('');

  const {
    reports: allReports,
    isLoading,
    error,
    refreshReports,
    markReturned,
    deleteReport,
  } = useReports();
  const { claims, refreshClaims } = useClaims();

  const reports = allReports.filter((report) => report.isOwner);
  const openCount = reports.filter((r) => r.status === 'Open').length;
  const returnedCount = reports.filter((r) => r.status === 'Returned').length;

  const handleMarkReturned = (id, name, pendingClaimsCount) => {
    if (busyReportId) {
      return;
    }

    const message =
      pendingClaimsCount > 0
        ? `Mark "${name}" as returned? This item still has ${pendingClaimsCount} pending claim ${pendingClaimsCount === 1 ? 'request' : 'requests'} waiting for review in Claims.`
        : `Mark "${name}" as returned?`;

    Alert.alert('Mark as Returned', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Mark Returned',
        onPress: async () => {
          setBusyReportId(id);
          try {
            const response = await markReturned(id);
            if (response?.error) {
              Alert.alert('Update Failed', response.error);
              return;
            }
            refreshClaims();
          } finally {
            setBusyReportId('');
          }
        },
      },
    ]);
  };

  const handleDelete = (id, name) => {
    if (busyReportId) {
      return;
    }

    Alert.alert(
      'Delete Report',
      `Are you sure you want to delete "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setBusyReportId(id);
            try {
              const response = await deleteReport(id);
              if (response?.error) {
                Alert.alert('Delete Failed', response.error);
                return;
              }
              refreshClaims();
            } finally {
              setBusyReportId('');
            }
          },
        },
      ]
    );
  };

  const openReportDetails = (report) => {
    router.push({
      pathname: '/report-details',
      params: {
        id: report.id,
      },
    });
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={GRADIENTS.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: Math.max(insets.top + 16, 36) }]}
      >
        <View style={styles.headerDecor} />
        <Text style={styles.headerTitle}>My Reports</Text>
        <Text style={styles.headerSubtitle}>
          Track and manage the items you posted
        </Text>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && allReports.length > 0}
            onRefresh={() => {
              refreshReports();
              refreshClaims();
            }}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{reports.length}</Text>
            <Text style={styles.summaryLabel}>Total</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={[styles.summaryNumber, { color: COLORS.openText }]}>
              {openCount}
            </Text>
            <Text style={styles.summaryLabel}>Open</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={[styles.summaryNumber, { color: COLORS.foundText }]}>
              {returnedCount}
            </Text>
            <Text style={styles.summaryLabel}>Returned</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Posted Items</Text>
          <TouchableOpacity
            style={styles.newButton}
            onPress={() => router.push('/report-form')}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={15} color={COLORS.primary} />
            <Text style={styles.newButtonText}>New</Text>
          </TouchableOpacity>
        </View>

        {error && allReports.length > 0 ? (
          <View style={styles.inlineErrorBanner}>
            <Ionicons
              name="alert-circle-outline"
              size={16}
              color={COLORS.danger}
            />
            <Text style={styles.inlineErrorText}>{error}</Text>
            <TouchableOpacity onPress={refreshReports}>
              <Text style={styles.inlineRetryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {isLoading && allReports.length === 0 ? (
          <View style={styles.emptyCard}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.emptyText}>Loading your reports...</Text>
          </View>
        ) : error && allReports.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconError}>
              <Ionicons
                name="cloud-offline-outline"
                size={24}
                color={COLORS.danger}
              />
            </View>
            <Text style={styles.emptyTitle}>Could not load reports</Text>
            <Text style={styles.emptyText}>{error}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={refreshReports}
              activeOpacity={0.85}
            >
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : reports.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="document-text-outline"
                size={26}
                color={COLORS.primary}
              />
            </View>
            <Text style={styles.emptyTitle}>No Reports Yet</Text>
            <Text style={styles.emptyText}>
              Items you report as Lost or Found will appear here for easy
              management.
            </Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => router.push('/report-form')}
              activeOpacity={0.85}
            >
              <Text style={styles.retryButtonText}>Post a Report</Text>
            </TouchableOpacity>
          </View>
        ) : (
          reports.map((report) => {
            const isBusy = busyReportId === report.id;
            const isLost = report.type === 'Lost';
            const pendingClaimsCount = claims.filter(
              (claim) =>
                claim.reportId === report.id &&
                claim.isIncoming &&
                claim.status === 'Pending'
            ).length;

            return (
              <View key={report.id} style={styles.reportCard}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => openReportDetails(report)}
                >
                  <View style={styles.cardBody}>
                    {report.imageUrl ? (
                      <Image
                        source={{ uri: report.imageUrl }}
                        style={styles.thumbnail}
                        contentFit="cover"
                        transition={180}
                      />
                    ) : (
                      <View
                        style={[
                          styles.placeholderThumb,
                          {
                            backgroundColor: isLost
                              ? COLORS.lostBg
                              : COLORS.foundBg,
                            borderColor: isLost
                              ? COLORS.lostBorder
                              : COLORS.foundBorder,
                          },
                        ]}
                      >
                        <Ionicons
                          name={getCategoryIonicon(report.category)}
                          size={24}
                          color={isLost ? COLORS.lostText : COLORS.foundText}
                        />
                      </View>
                    )}

                    <View style={styles.cardInfo}>
                      <Text style={styles.itemName} numberOfLines={1}>
                        {report.name}
                      </Text>
                      <Text style={styles.itemDescription} numberOfLines={2}>
                        {report.description}
                      </Text>
                      <View style={styles.badgeRow}>
                        <TypeBadge type={report.type} compact />
                        <ReportStatusBadge status={report.status} compact />
                      </View>
                    </View>
                  </View>

                  <View style={styles.detailsRow}>
                    <View style={styles.detailChip}>
                      <Ionicons
                        name="pricetag-outline"
                        size={11}
                        color={COLORS.textSecondary}
                      />
                      <Text style={styles.detailText}>{report.category}</Text>
                    </View>
                    <View style={styles.detailChip}>
                      <Ionicons
                        name="location-outline"
                        size={11}
                        color={COLORS.textSecondary}
                      />
                      <Text style={styles.detailText}>{report.location}</Text>
                    </View>
                    <View style={styles.detailChip}>
                      <Ionicons
                        name="calendar-outline"
                        size={11}
                        color={COLORS.textSecondary}
                      />
                      <Text style={styles.detailText}>{report.date}</Text>
                    </View>
                  </View>

                  {pendingClaimsCount > 0 ? (
                    <View style={styles.pendingClaimsNote}>
                      <Ionicons
                        name="time-outline"
                        size={13}
                        color={COLORS.pendingText}
                      />
                      <Text style={styles.pendingClaimsNoteText}>
                        {pendingClaimsCount} pending claim{' '}
                        {pendingClaimsCount === 1 ? 'request' : 'requests'}
                      </Text>
                    </View>
                  ) : null}
                </TouchableOpacity>

                <View style={styles.divider} />

                <View style={styles.actionRow}>
                  {report.status === 'Open' ? (
                    <TouchableOpacity
                      style={[
                        styles.returnButton,
                        isBusy && styles.disabledButton,
                      ]}
                      onPress={() =>
                        handleMarkReturned(
                          report.id,
                          report.name,
                          pendingClaimsCount
                        )
                      }
                      disabled={Boolean(busyReportId)}
                      activeOpacity={0.85}
                    >
                      {isBusy ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <>
                          <Ionicons
                            name="checkmark-done-outline"
                            size={15}
                            color="#FFFFFF"
                          />
                          <Text style={styles.returnButtonText}>
                            Mark Returned
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.completedLabel}>
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color={COLORS.foundText}
                      />
                      <Text style={styles.completedText}>Item Returned</Text>
                    </View>
                  )}

                  <TouchableOpacity
                    style={[
                      styles.deleteButton,
                      isBusy && styles.disabledButton,
                    ]}
                    onPress={() => handleDelete(report.id, report.name)}
                    disabled={Boolean(busyReportId)}
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={15}
                      color={COLORS.danger}
                    />
                    <Text style={styles.deleteButtonText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <BottomNav activeRoute="my-reports" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  headerDecor: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(217, 119, 6, 0.14)',
    top: -50,
    right: -40,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: COLORS.textOnPrimaryMuted,
    fontSize: 13,
    marginTop: 4,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 28,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  summaryNumber: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: '800',
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
  },
  newButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  newButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  reportCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  cardBody: {
    flexDirection: 'row',
    gap: 12,
  },
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceAlt,
  },
  placeholderThumb: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
  },
  itemDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  detailsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
  },
  detailChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  detailText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '600',
  },
  pendingClaimsNote: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.pendingBg,
    borderWidth: 1,
    borderColor: COLORS.pendingBorder,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  pendingClaimsNoteText: {
    color: COLORS.pendingText,
    fontSize: 11,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.surfaceAlt,
    marginVertical: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  returnButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 11,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  returnButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  completedLabel: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
  },
  completedText: {
    color: COLORS.foundText,
    fontSize: 12,
    fontWeight: '700',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 11,
    paddingHorizontal: 15,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
  },
  deleteButtonText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.65,
  },
  inlineErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.dangerSoft,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.danger,
  },
  inlineRetryText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    paddingVertical: 32,
    paddingHorizontal: 22,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  emptyIconError: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.dangerSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 18,
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
