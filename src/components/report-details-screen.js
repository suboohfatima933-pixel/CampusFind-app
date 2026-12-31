import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useClaims } from '../context/claims-context';
import { useReports } from '../context/reports-context';
import { getCategoryIcon } from '../utils/item-helpers';
import { validateClaimDescription } from '../utils/validation';

export default function ReportDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const { reports, isLoading, markReturned, deleteReport } = useReports();
  const { claims, submitClaim, refreshClaims } = useClaims();

  const [busyAction, setBusyAction] = useState('');
  const [claimModalVisible, setClaimModalVisible] = useState(false);
  const [claimDescription, setClaimDescription] = useState('');
  const [claimError, setClaimError] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);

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
                return;
              }
              refreshClaims();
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
              refreshClaims();
              handleBack();
            } finally {
              setBusyAction('');
            }
          },
        },
      ]
    );
  };

  const existingClaim = report?.id
    ? claims.find((claim) => claim.reportId === report.id && claim.isMine)
    : null;

  const incomingPendingCount =
    report?.id && report.isOwner
      ? claims.filter(
          (claim) =>
            claim.reportId === report.id &&
            claim.isIncoming &&
            claim.status === 'Pending'
        ).length
      : 0;

  const openClaimModal = () => {
    setClaimError('');
    setClaimDescription('');
    setClaimModalVisible(true);
  };

  const closeClaimModal = () => {
    if (submittingClaim) {
      return;
    }
    Keyboard.dismiss();
    setClaimModalVisible(false);
    setClaimError('');
  };

  const handleSubmitClaim = async () => {
    if (submittingClaim || !report) {
      return;
    }

    const validationError = validateClaimDescription(claimDescription);
    if (validationError) {
      setClaimError(validationError);
      return;
    }

    setClaimError('');
    Keyboard.dismiss();
    setSubmittingClaim(true);

    try {
      const response = await submitClaim({
        report,
        description: claimDescription,
      });

      if (response.error) {
        setClaimError(response.error);
        return;
      }

      setClaimModalVisible(false);
      setClaimDescription('');
      Alert.alert(
        'Claim Request Sent',
        'Your claim request has been sent to the finder for review.'
      );
    } finally {
      setSubmittingClaim(false);
    }
  };

  const showClaimButton = Boolean(
    report &&
      report.id &&
      report.type === 'Found' &&
      !report.isOwner &&
      report.status === 'Open' &&
      !existingClaim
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

            {report.isOwner && incomingPendingCount > 0 ? (
              <TouchableOpacity
                style={styles.pendingClaimsBanner}
                onPress={() => router.replace('/claims')}
                activeOpacity={0.85}
              >
                <Text style={styles.pendingClaimsBannerText}>
                  {incomingPendingCount} pending claim{' '}
                  {incomingPendingCount === 1 ? 'request' : 'requests'} · Tap to review
                </Text>
              </TouchableOpacity>
            ) : null}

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

            {existingClaim ? (
              <View style={styles.myClaimCard}>
                <View style={styles.myClaimHeader}>
                  <Text style={styles.sectionTitleNoMargin}>
                    Your Claim Request
                  </Text>
                  <View
                    style={[
                      styles.claimStatusBadge,
                      existingClaim.status === 'Approved'
                        ? styles.claimApprovedBadge
                        : existingClaim.status === 'Rejected'
                          ? styles.claimRejectedBadge
                          : styles.claimPendingBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.claimStatusText,
                        existingClaim.status === 'Approved'
                          ? styles.claimApprovedText
                          : existingClaim.status === 'Rejected'
                            ? styles.claimRejectedText
                            : styles.claimPendingText,
                      ]}
                    >
                      {existingClaim.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.myClaimDescription}>
                  {existingClaim.description}
                </Text>
                <Text style={styles.myClaimDate}>
                  Submitted on {existingClaim.date}
                </Text>
              </View>
            ) : null}

            {showClaimButton ? (
              <TouchableOpacity
                style={styles.claimButton}
                onPress={openClaimModal}
                activeOpacity={0.85}
              >
                <Text style={styles.claimButtonText}>Claim Item</Text>
              </TouchableOpacity>
            ) : null}

            {!report.isOwner &&
            !existingClaim &&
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

      <Modal
        visible={claimModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeClaimModal}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Claim This Item</Text>
            <Text style={styles.modalSubtitle}>
              Describe a detail proving this item is yours (for example a mark,
              sticker, or contents).
            </Text>

            <TextInput
              style={[
                styles.modalInput,
                claimError ? styles.modalInputError : null,
              ]}
              placeholder="Write your ownership proof..."
              placeholderTextColor="#94A3B8"
              value={claimDescription}
              onChangeText={(value) => {
                setClaimDescription(value);
                if (claimError) {
                  setClaimError('');
                }
              }}
              multiline
              textAlignVertical="top"
              maxLength={500}
              editable={!submittingClaim}
            />

            <Text style={styles.modalHelperText}>
              Avoid sharing private numbers such as CNIC or phone numbers.
            </Text>

            {claimError ? (
              <Text style={styles.modalErrorText}>{claimError}</Text>
            ) : null}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={closeClaimModal}
                disabled={submittingClaim}
                activeOpacity={0.85}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalSubmitButton,
                  submittingClaim && styles.disabledButton,
                ]}
                onPress={handleSubmitClaim}
                disabled={submittingClaim}
                activeOpacity={0.85}
              >
                {submittingClaim ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSubmitText}>Submit Claim</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  pendingClaimsBanner: {
    backgroundColor: '#FEF3C7',
    borderRadius: 13,
    paddingVertical: 13,
    paddingHorizontal: 16,
    marginTop: 17,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  pendingClaimsBannerText: {
    color: '#92400E',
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
  myClaimCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginTop: 17,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  myClaimHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  sectionTitleNoMargin: {
    color: '#172554',
    fontSize: 16,
    fontWeight: '800',
    flexShrink: 1,
  },
  claimStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  claimPendingBadge: {
    backgroundColor: '#FEF3C7',
  },
  claimApprovedBadge: {
    backgroundColor: '#DCFCE7',
  },
  claimRejectedBadge: {
    backgroundColor: '#FEE2E2',
  },
  claimStatusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  claimPendingText: {
    color: '#92400E',
  },
  claimApprovedText: {
    color: '#15803D',
  },
  claimRejectedText: {
    color: '#B91C1C',
  },
  myClaimDescription: {
    color: '#475569',
    fontSize: 13,
    lineHeight: 21,
  },
  myClaimDate: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalTitle: {
    color: '#172554',
    fontSize: 20,
    fontWeight: '800',
  },
  modalSubtitle: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 16,
  },
  modalInput: {
    height: 115,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingTop: 12,
    fontSize: 14,
    color: '#172554',
    backgroundColor: '#FFFFFF',
  },
  modalInputError: {
    borderColor: '#DC2626',
  },
  modalHelperText: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 6,
  },
  modalErrorText: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 8,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  modalCancelButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCancelText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '700',
  },
  modalSubmitButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#1E3A8A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSubmitText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  footerText: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 25,
  },
});
