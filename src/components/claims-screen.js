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
import { useAuth } from '../context/auth-context';
import { useClaims } from '../context/claims-context';
import { useReports } from '../context/reports-context';
import BottomNav from './bottom-nav';
import ImageViewerModal from './image-viewer-modal';
import { ClaimStatusBadge } from './status-badges';
import {
  COLORS,
  GRADIENTS,
  RADIUS,
  SHADOWS,
  getCategoryIonicon,
} from '../constants/campus-theme';

export default function ClaimsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const { claims, isLoading, error, refreshClaims, decideClaim } = useClaims();
  const { refreshReports } = useReports();
  const [busyClaimId, setBusyClaimId] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);
  const [viewerImage, setViewerImage] = useState(null);

  const handleRefresh = () => {
    refreshClaims();
    refreshReports();
  };

  const incomingRequests = claims.filter((claim) => claim.isIncoming);
  const pendingCount = incomingRequests.filter(
    (claim) => claim.status === 'Pending'
  ).length;
  const approvedCount = incomingRequests.filter(
    (claim) => claim.status === 'Approved'
  ).length;
  const rejectedCount = incomingRequests.filter(
    (claim) => claim.status === 'Rejected'
  ).length;

  const handleRequest = (request, action) => {
    if (busyClaimId || request.status !== 'Pending') {
      return;
    }

    const nextStatus = action === 'Approve' ? 'Approved' : 'Rejected';

    Alert.alert(
      `${action} Claim`,
      `Are you sure you want to ${action.toLowerCase()} ${request.claimantName}'s claim for "${request.itemName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action,
          style: action === 'Reject' ? 'destructive' : 'default',
          onPress: async () => {
            setBusyClaimId(request.id);
            try {
              const response = await decideClaim(request.id, nextStatus);
              if (response?.error) {
                Alert.alert('Update Failed', response.error);
                return;
              }
              if (response?.warning) {
                Alert.alert(
                  'Claim Approved with Warning',
                  `The claim was approved. ${response.warning}`
                );
                return;
              }
              Alert.alert(
                'Request Updated',
                nextStatus === 'Approved'
                  ? 'The claim has been approved and the item is now marked as Returned.'
                  : 'The claim has been rejected.'
              );
            } finally {
              setBusyClaimId('');
            }
          },
        },
      ]
    );
  };

  const openReport = (request) => {
    if (!request.reportId) {
      return;
    }
    router.push({
      pathname: '/report-details',
      params: { id: request.reportId },
    });
  };

  const handleLogout = () => {
    if (loggingOut) {
      return;
    }

    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          setLoggingOut(true);
          try {
            const response = await signOut();
            if (response?.error) {
              Alert.alert('Log Out Failed', response.error);
              return;
            }
            if (router.canDismiss()) {
              router.dismissAll();
            }
            router.replace('/');
          } finally {
            setLoggingOut(false);
          }
        },
      },
    ]);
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
        <Text style={styles.headerTitle}>Claim Requests</Text>
        <Text style={styles.headerSubtitle}>
          Verify ownership claims for your found items
        </Text>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && claims.length > 0}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryNumber, { color: COLORS.pendingText }]}>
              {pendingCount}
            </Text>
            <Text style={styles.summaryLabel}>Pending</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={[styles.summaryNumber, { color: COLORS.foundText }]}>
              {approvedCount}
            </Text>
            <Text style={styles.summaryLabel}>Approved</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={[styles.summaryNumber, { color: COLORS.danger }]}>
              {rejectedCount}
            </Text>
            <Text style={styles.summaryLabel}>Rejected</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Received Requests</Text>

        {error && claims.length > 0 ? (
          <View style={styles.inlineErrorBanner}>
            <Ionicons
              name="alert-circle-outline"
              size={16}
              color={COLORS.danger}
            />
            <Text style={styles.inlineErrorText}>{error}</Text>
            <TouchableOpacity onPress={handleRefresh}>
              <Text style={styles.inlineRetryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {isLoading && claims.length === 0 ? (
          <View style={styles.emptyCard}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.emptyText}>Loading claim requests...</Text>
          </View>
        ) : error && claims.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconError}>
              <Ionicons
                name="cloud-offline-outline"
                size={24}
                color={COLORS.danger}
              />
            </View>
            <Text style={styles.emptyTitle}>Could not load requests</Text>
            <Text style={styles.emptyText}>{error}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={refreshClaims}
              activeOpacity={0.85}
            >
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : incomingRequests.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="shield-checkmark-outline"
                size={26}
                color={COLORS.primary}
              />
            </View>
            <Text style={styles.emptyTitle}>No Claim Requests Yet</Text>
            <Text style={styles.emptyText}>
              Requests submitted for your found items will appear here for
              review.
            </Text>
          </View>
        ) : (
          incomingRequests.map((request) => {
            const isBusy = busyClaimId === request.id;

            return (
              <View key={request.id} style={styles.requestCard}>
                <TouchableOpacity
                  style={styles.itemHeader}
                  onPress={() => openReport(request)}
                  activeOpacity={0.82}
                >
                  {request.itemImageUrl ? (
                    <Image
                      source={{ uri: request.itemImageUrl }}
                      style={styles.itemThumb}
                      contentFit="cover"
                      transition={180}
                    />
                  ) : (
                    <View style={styles.itemIcon}>
                      <Ionicons
                        name={getCategoryIonicon(request.itemCategory)}
                        size={21}
                        color={COLORS.foundText}
                      />
                    </View>
                  )}

                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {request.itemName}
                    </Text>
                    <Text style={styles.itemLabel}>
                      Found · {request.itemLocation}
                    </Text>
                  </View>

                  <ClaimStatusBadge status={request.status} />
                </TouchableOpacity>

                <View style={styles.divider} />

                <View style={styles.claimantBox}>
                  <View style={styles.claimantAvatar}>
                    <Ionicons name="person-outline" size={16} color={COLORS.primary} />
                  </View>
                  <View style={styles.claimantInfo}>
                    <Text style={styles.claimantName}>
                      {request.claimantName}
                    </Text>
                    {request.claimantEmail ? (
                      <Text style={styles.claimantEmail} selectable>
                        {request.claimantEmail}
                      </Text>
                    ) : null}
                  </View>
                </View>

                <Text style={styles.detailLabel}>Ownership Proof</Text>
                <Text style={styles.description}>{request.description}</Text>

                {request.imageUrl ? (
                  <TouchableOpacity
                    style={styles.proofWrap}
                    activeOpacity={0.9}
                    onPress={() =>
                      setViewerImage({
                        url: request.imageUrl,
                        title: `Proof from ${request.claimantName}`,
                      })
                    }
                  >
                    <Image
                      source={{ uri: request.imageUrl }}
                      style={styles.proofImage}
                      contentFit="cover"
                      transition={180}
                    />
                    <View style={styles.proofBadge}>
                      <Ionicons name="expand-outline" size={12} color="#FFFFFF" />
                      <Text style={styles.proofBadgeText}>View Proof Photo</Text>
                    </View>
                  </TouchableOpacity>
                ) : null}

                <View style={styles.dateRow}>
                  <Ionicons
                    name="calendar-outline"
                    size={12}
                    color={COLORS.textMuted}
                  />
                  <Text style={styles.dateText}>{request.date}</Text>
                </View>

                {request.status === 'Pending' ? (
                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={[
                        styles.approveButton,
                        busyClaimId && styles.disabledButton,
                      ]}
                      onPress={() => handleRequest(request, 'Approve')}
                      disabled={Boolean(busyClaimId)}
                      activeOpacity={0.85}
                    >
                      {isBusy ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <>
                          <Ionicons
                            name="checkmark-outline"
                            size={16}
                            color="#FFFFFF"
                          />
                          <Text style={styles.approveButtonText}>Approve</Text>
                        </>
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.rejectButton,
                        busyClaimId && styles.disabledButton,
                      ]}
                      onPress={() => handleRequest(request, 'Reject')}
                      disabled={Boolean(busyClaimId)}
                      activeOpacity={0.85}
                    >
                      <Ionicons
                        name="close-outline"
                        size={16}
                        color={COLORS.danger}
                      />
                      <Text style={styles.rejectButtonText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View
                    style={[
                      styles.decisionBanner,
                      {
                        backgroundColor:
                          request.status === 'Approved'
                            ? COLORS.approvedBg
                            : COLORS.rejectedBg,
                        borderColor:
                          request.status === 'Approved'
                            ? COLORS.approvedBorder
                            : COLORS.rejectedBorder,
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        request.status === 'Approved'
                          ? 'checkmark-circle-outline'
                          : 'close-circle-outline'
                      }
                      size={16}
                      color={
                        request.status === 'Approved'
                          ? COLORS.approvedText
                          : COLORS.rejectedText
                      }
                    />
                    <Text
                      style={[
                        styles.decisionText,
                        {
                          color:
                            request.status === 'Approved'
                              ? COLORS.approvedText
                              : COLORS.rejectedText,
                        },
                      ]}
                    >
                      {request.status === 'Approved'
                        ? 'You approved this claim request.'
                        : 'You rejected this claim request.'}
                    </Text>
                  </View>
                )}
              </View>
            );
          })
        )}

        <View style={styles.accountSection}>
          {user?.email ? (
            <View style={styles.accountCard}>
              <View style={styles.accountAvatar}>
                <Ionicons name="person" size={18} color={COLORS.primary} />
              </View>
              <View style={styles.accountDetails}>
                <Text style={styles.accountLabel}>Signed in as</Text>
                <Text style={styles.accountName}>{user.fullName}</Text>
                <Text style={styles.accountEmail}>{user.email}</Text>
              </View>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.logoutButton, loggingOut && styles.disabledButton]}
            onPress={handleLogout}
            disabled={loggingOut}
            activeOpacity={0.85}
          >
            {loggingOut ? (
              <ActivityIndicator size="small" color={COLORS.danger} />
            ) : (
              <>
                <Ionicons
                  name="log-out-outline"
                  size={17}
                  color={COLORS.danger}
                />
                <Text style={styles.logoutButtonText}>Log Out</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomNav activeRoute="claims" />

      <ImageViewerModal
        visible={Boolean(viewerImage)}
        imageUrl={viewerImage?.url}
        title={viewerImage?.title}
        onClose={() => setViewerImage(null)}
      />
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
  sectionTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },
  requestCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 15,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  itemThumb: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceAlt,
  },
  itemIcon: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.foundBg,
    borderWidth: 1,
    borderColor: COLORS.foundBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
    marginRight: 4,
  },
  itemName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
  },
  itemLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 3,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.surfaceAlt,
    marginVertical: 12,
  },
  claimantBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  claimantAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  claimantInfo: {
    flex: 1,
  },
  claimantName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  claimantEmail: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  detailLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 4,
  },
  description: {
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 19,
  },
  proofWrap: {
    marginTop: 12,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  proofImage: {
    width: '100%',
    height: 165,
    backgroundColor: COLORS.surfaceAlt,
  },
  proofBadge: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(10, 28, 28, 0.72)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  proofBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
  },
  dateText: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  approveButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  approveButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  rejectButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 5,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
    paddingVertical: 12,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectButtonText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.65,
  },
  decisionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 14,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  decisionText: {
    fontSize: 12,
    fontWeight: '700',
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
    marginTop: 14,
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
  accountSection: {
    marginTop: 16,
    gap: 10,
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  accountAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountDetails: {
    flex: 1,
  },
  accountLabel: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  accountName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  accountEmail: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 1,
  },
  logoutButton: {
    flexDirection: 'row',
    gap: 7,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  logoutButtonText: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '800',
  },
});
