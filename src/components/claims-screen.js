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
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/auth-context';
import { useClaims } from '../context/claims-context';
import { useReports } from '../context/reports-context';
import { getCategoryIcon } from '../utils/item-helpers';
import BottomNav from './bottom-nav';

export default function ClaimsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const { claims, isLoading, error, refreshClaims, decideClaim } = useClaims();
  const { refreshReports } = useReports();
  const [busyClaimId, setBusyClaimId] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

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
        {
          text: 'Cancel',
          style: 'cancel',
        },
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
      {
        text: 'Cancel',
        style: 'cancel',
      },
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
      <View style={[styles.header, { paddingTop: insets.top + 18 }]}>
        <Text style={styles.headerTitle}>Claim Requests</Text>
        <Text style={styles.headerSubtitle}>
          Review requests for your found items
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && claims.length > 0}
            onRefresh={handleRefresh}
            colors={['#1E3A8A']}
            tintColor="#1E3A8A"
          />
        }
      >
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{pendingCount}</Text>
            <Text style={styles.summaryLabel}>Pending</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{approvedCount}</Text>
            <Text style={styles.summaryLabel}>Approved</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{rejectedCount}</Text>
            <Text style={styles.summaryLabel}>Rejected</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Received Requests</Text>

        {error && claims.length > 0 ? (
          <View style={styles.inlineErrorBanner}>
            <Text style={styles.inlineErrorText}>{error}</Text>
            <TouchableOpacity onPress={handleRefresh}>
              <Text style={styles.inlineRetryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {isLoading && claims.length === 0 ? (
          <View style={styles.emptyCard}>
            <ActivityIndicator size="large" color="#1E3A8A" />
            <Text style={styles.emptyText}>Loading claim requests...</Text>
          </View>
        ) : error && claims.length === 0 ? (
          <View style={styles.emptyCard}>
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
            <Text style={styles.emptyTitle}>No Claim Requests Yet</Text>
            <Text style={styles.emptyText}>
              New claim requests for your found items will appear here.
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
                  activeOpacity={0.8}
                >
                  <View style={styles.itemIcon}>
                    <Text style={styles.itemIconText}>
                      {getCategoryIcon(request.itemCategory)}
                    </Text>
                  </View>

                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{request.itemName}</Text>
                    <Text style={styles.itemLabel}>
                      Found Item · {request.itemLocation}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      request.status === 'Approved'
                        ? styles.approvedBadge
                        : request.status === 'Rejected'
                          ? styles.rejectedBadge
                          : styles.pendingBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        request.status === 'Approved'
                          ? styles.approvedText
                          : request.status === 'Rejected'
                            ? styles.rejectedText
                            : styles.pendingText,
                      ]}
                    >
                      {request.status}
                    </Text>
                  </View>
                </TouchableOpacity>

                <View style={styles.divider} />

                <Text style={styles.detailLabel}>Claimant</Text>
                <Text style={styles.claimantName}>{request.claimantName}</Text>
                {request.claimantEmail ? (
                  <Text style={styles.claimantEmail}>
                    {request.claimantEmail}
                  </Text>
                ) : null}

                <Text style={styles.detailLabel}>Claim Description</Text>
                <Text style={styles.description}>{request.description}</Text>

                <Text style={styles.dateText}>{request.date}</Text>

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
                        <Text style={styles.approveButtonText}>Approve</Text>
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
                      <Text style={styles.rejectButtonText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View
                    style={[
                      styles.decisionBanner,
                      request.status === 'Approved'
                        ? styles.approvedBadge
                        : styles.rejectedBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.decisionText,
                        request.status === 'Approved'
                          ? styles.approvedText
                          : styles.rejectedText,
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

        {user?.email ? (
          <View style={styles.accountCard}>
            <Text style={styles.accountLabel}>Signed in as</Text>
            <Text style={styles.accountName}>{user.fullName}</Text>
            <Text style={styles.accountEmail}>{user.email}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[
            styles.logoutButton,
            loggingOut && styles.disabledButton,
          ]}
          onPress={handleLogout}
          disabled={loggingOut}
          activeOpacity={0.85}
        >
          {loggingOut ? (
            <ActivityIndicator size="small" color="#B91C1C" />
          ) : (
            <Text style={styles.logoutButtonText}>Log Out</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      <BottomNav activeRoute="claims" />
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
    paddingBottom: 27,
    paddingHorizontal: 22,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: '#DBEAFE',
    fontSize: 13,
    marginTop: 6,
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 25,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 25,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    paddingVertical: 17,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  summaryNumber: {
    color: '#1E3A8A',
    fontSize: 23,
    fontWeight: '800',
  },
  summaryLabel: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 5,
    textAlign: 'center',
  },
  sectionTitle: {
    color: '#172554',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 14,
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 17,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemIconText: {
    color: '#1E3A8A',
    fontSize: 17,
    fontWeight: '800',
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  itemName: {
    color: '#172554',
    fontSize: 15,
    fontWeight: '800',
  },
  itemLabel: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pendingBadge: {
    backgroundColor: '#FEF3C7',
  },
  approvedBadge: {
    backgroundColor: '#DCFCE7',
  },
  rejectedBadge: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  pendingText: {
    color: '#92400E',
  },
  approvedText: {
    color: '#15803D',
  },
  rejectedText: {
    color: '#B91C1C',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 15,
  },
  detailLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 10,
  },
  claimantName: {
    color: '#172554',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 5,
  },
  claimantEmail: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  description: {
    color: '#475569',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },
  dateText: {
    color: '#94A3B8',
    fontSize: 10,
    marginTop: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  approveButton: {
    flex: 1,
    backgroundColor: '#1E3A8A',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  approveButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  rejectButton: {
    flex: 1,
    backgroundColor: '#FEE2E2',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  rejectButtonText: {
    color: '#B91C1C',
    fontSize: 12,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.65,
  },
  decisionBanner: {
    marginTop: 16,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  decisionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyTitle: {
    color: '#172554',
    fontSize: 16,
    fontWeight: '800',
  },
  emptyText: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 18,
  },
  retryButton: {
    marginTop: 14,
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  inlineErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 12,
    color: '#B91C1C',
  },
  inlineRetryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E3A8A',
  },
  accountCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 15,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  accountLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },
  accountName: {
    color: '#172554',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 4,
  },
  accountEmail: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  logoutButton: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 15,
  },
  logoutButtonText: {
    color: '#B91C1C',
    fontSize: 13,
    fontWeight: '800',
  },
});
