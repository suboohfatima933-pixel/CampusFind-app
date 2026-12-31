import React, { useEffect, useState } from 'react';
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
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useClaims } from '../context/claims-context';
import { useReports } from '../context/reports-context';
import ImagePickerField from './image-picker-field';
import ImageViewerModal from './image-viewer-modal';
import {
  ClaimStatusBadge,
  ReportStatusBadge,
  TypeBadge,
} from './status-badges';
import { validateClaimDescription } from '../utils/validation';
import {
  COLORS,
  GRADIENTS,
  RADIUS,
  SHADOWS,
  getCategoryIonicon,
} from '../constants/campus-theme';

export default function ReportDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const { reports, isLoading, markReturned, deleteReport } = useReports();
  const { claims, submitClaim, refreshClaims, fetchPosterContact } = useClaims();

  const [busyAction, setBusyAction] = useState('');
  const [claimModalVisible, setClaimModalVisible] = useState(false);
  const [claimDescription, setClaimDescription] = useState('');
  const [claimImage, setClaimImage] = useState(null);
  const [claimError, setClaimError] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);

  const [posterContact, setPosterContact] = useState(null);
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState('');

  const [viewerImage, setViewerImage] = useState(null);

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
          imageUrl: '',
          isOwner: params.isOwner === 'true',
        }
      : null);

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

  useEffect(() => {
    let active = true;

    if (
      !report?.id ||
      report.isOwner ||
      report.type !== 'Found' ||
      !existingClaim
    ) {
      setPosterContact(null);
      setContactError('');
      setContactLoading(false);
      return () => {
        active = false;
      };
    }

    setContactLoading(true);
    setContactError('');

    fetchPosterContact(report.id).then((result) => {
      if (!active) {
        return;
      }
      setPosterContact(result.contact);
      setContactError(result.error || '');
      setContactLoading(false);
    });

    return () => {
      active = false;
    };
  }, [
    report?.id,
    report?.isOwner,
    report?.type,
    existingClaim?.id,
    fetchPosterContact,
  ]);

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

    const message =
      incomingPendingCount > 0
        ? `Mark "${report.name}" as returned? This item still has ${incomingPendingCount} pending claim ${incomingPendingCount === 1 ? 'request' : 'requests'} waiting in Claims.`
        : `Mark "${report.name}" as returned?`;

    Alert.alert('Mark as Returned', message, [
      { text: 'Cancel', style: 'cancel' },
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
    ]);
  };

  const handleDelete = () => {
    if (!report?.id || busyAction) {
      return;
    }

    Alert.alert(
      'Delete Report',
      `Are you sure you want to delete "${report.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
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

  const openClaimModal = () => {
    setClaimError('');
    setClaimDescription('');
    setClaimImage(null);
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
        image: claimImage,
      });

      if (response.error) {
        setClaimError(response.error);
        return;
      }

      setClaimModalVisible(false);
      setClaimDescription('');
      setClaimImage(null);
      Alert.alert(
        'Claim Request Sent',
        'Your claim request has been sent to the finder. Their contact email is now shown under Your Claim Request.'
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

  const isLost = report?.type === 'Lost';

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={GRADIENTS.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: Math.max(insets.top + 14, 34) }]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Report Details</Text>
          <Text style={styles.headerSubtitle}>
            Item information & status
          </Text>
        </View>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 28, 36) },
        ]}
      >
        {isLoading && !report ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.stateText}>Loading report details...</Text>
          </View>
        ) : !report ? (
          <View style={styles.stateCard}>
            <View style={styles.missingIconCircle}>
              <Ionicons
                name="document-outline"
                size={28}
                color={COLORS.primary}
              />
            </View>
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
            <View style={styles.heroCard}>
              {report.imageUrl ? (
                <TouchableOpacity
                  activeOpacity={0.92}
                  onPress={() =>
                    setViewerImage({
                      url: report.imageUrl,
                      title: report.name,
                    })
                  }
                >
                  <Image
                    source={{ uri: report.imageUrl }}
                    style={styles.heroImage}
                    contentFit="cover"
                    transition={200}
                  />
                  <View style={styles.zoomHintPill}>
                    <Ionicons name="expand-outline" size={13} color="#FFFFFF" />
                    <Text style={styles.zoomHintText}>View Photo</Text>
                  </View>
                </TouchableOpacity>
              ) : (
                <View
                  style={[
                    styles.heroPlaceholder,
                    {
                      backgroundColor: isLost ? COLORS.lostBg : COLORS.foundBg,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.heroPlaceholderIcon,
                      {
                        borderColor: isLost
                          ? COLORS.lostBorder
                          : COLORS.foundBorder,
                      },
                    ]}
                  >
                    <Ionicons
                      name={getCategoryIonicon(report.category)}
                      size={38}
                      color={isLost ? COLORS.lostText : COLORS.foundText}
                    />
                  </View>
                  <Text style={styles.heroPlaceholderText}>
                    No photo attached
                  </Text>
                </View>
              )}

              <View style={styles.heroBody}>
                <View style={styles.badgeRow}>
                  <TypeBadge type={report.type} />
                  <ReportStatusBadge status={report.status} />
                </View>

                <Text style={styles.itemName}>{report.name}</Text>
                <Text style={styles.categoryText}>{report.category}</Text>

                <View style={styles.divider} />

                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.description}>{report.description}</Text>
              </View>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.sectionTitle}>Report Information</Text>

              <InfoRow icon="pricetag-outline" label="Category" value={report.category} />
              <InfoRow icon="location-outline" label="Location" value={report.location} />
              <InfoRow icon="calendar-outline" label="Date" value={report.date} />
              <InfoRow icon="flag-outline" label="Type" value={report.type} />
              <InfoRow
                icon="person-outline"
                label="Posted By"
                value={report.isOwner ? 'You' : report.ownerName || 'Student'}
                last
              />
            </View>

            {existingClaim ? (
              <View style={styles.claimCard}>
                <View style={styles.claimHeader}>
                  <Text style={styles.sectionTitleNoMargin}>
                    Your Claim Request
                  </Text>
                  <ClaimStatusBadge status={existingClaim.status} />
                </View>

                <Text style={styles.claimDescription}>
                  {existingClaim.description}
                </Text>

                {existingClaim.imageUrl ? (
                  <TouchableOpacity
                    style={styles.proofThumbWrap}
                    activeOpacity={0.9}
                    onPress={() =>
                      setViewerImage({
                        url: existingClaim.imageUrl,
                        title: 'Your Ownership Proof',
                      })
                    }
                  >
                    <Image
                      source={{ uri: existingClaim.imageUrl }}
                      style={styles.proofThumb}
                      contentFit="cover"
                      transition={180}
                    />
                    <View style={styles.proofOverlayLabel}>
                      <Ionicons name="expand-outline" size={12} color="#FFFFFF" />
                      <Text style={styles.proofOverlayText}>Attached Proof</Text>
                    </View>
                  </TouchableOpacity>
                ) : null}

                <Text style={styles.claimDate}>
                  Submitted on {existingClaim.date}
                </Text>

                {!report.isOwner && report.type === 'Found' ? (
                  <View style={styles.contactBox}>
                    <View style={styles.contactTitleRow}>
                      <View style={styles.contactIconWrap}>
                        <Ionicons
                          name="mail-outline"
                          size={16}
                          color={COLORS.primary}
                        />
                      </View>
                      <Text style={styles.contactTitle}>
                        Found Item Poster Contact
                      </Text>
                    </View>

                    {contactLoading ? (
                      <View style={styles.contactLoadingRow}>
                        <ActivityIndicator size="small" color={COLORS.primary} />
                        <Text style={styles.contactHint}>
                          Loading poster contact email...
                        </Text>
                      </View>
                    ) : posterContact?.ownerEmail ? (
                      <View style={styles.contactDetails}>
                        <Text style={styles.contactName}>
                          {posterContact.ownerName}
                        </Text>
                        <Text
                          style={styles.contactEmail}
                          selectable
                        >
                          {posterContact.ownerEmail}
                        </Text>
                        <Text style={styles.contactHint}>
                          Shared with you because you submitted a claim for this
                          found item. Tap and hold the email to copy.
                        </Text>
                      </View>
                    ) : (
                      <Text style={styles.contactHint}>
                        {contactError ||
                          'Contact email is currently unavailable.'}
                      </Text>
                    )}
                  </View>
                ) : null}
              </View>
            ) : null}

            {report.isOwner && incomingPendingCount > 0 ? (
              <TouchableOpacity
                style={styles.pendingClaimsBanner}
                onPress={() => router.replace('/claims')}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="shield-checkmark-outline"
                  size={18}
                  color={COLORS.pendingText}
                />
                <Text style={styles.pendingClaimsBannerText}>
                  {incomingPendingCount} pending claim{' '}
                  {incomingPendingCount === 1 ? 'request' : 'requests'} · Tap to
                  review
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={COLORS.pendingText}
                />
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
                      <>
                        <Ionicons
                          name="checkmark-done-outline"
                          size={18}
                          color="#FFFFFF"
                        />
                        <Text style={styles.primaryButtonText}>
                          Mark Returned
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                ) : (
                  <View style={styles.returnedBanner}>
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={18}
                      color={COLORS.foundText}
                    />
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
                    <ActivityIndicator color={COLORS.danger} />
                  ) : (
                    <>
                      <Ionicons
                        name="trash-outline"
                        size={17}
                        color={COLORS.danger}
                      />
                      <Text style={styles.deleteButtonText}>Delete Report</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : null}

            {showClaimButton ? (
              <TouchableOpacity
                style={styles.claimButton}
                onPress={openClaimModal}
                activeOpacity={0.88}
              >
                <Ionicons
                  name="hand-left-outline"
                  size={18}
                  color="#FFFFFF"
                />
                <Text style={styles.claimButtonText}>Claim This Item</Text>
              </TouchableOpacity>
            ) : null}

            {!report.isOwner &&
            !existingClaim &&
            report.type === 'Found' &&
            report.status === 'Returned' ? (
              <View style={styles.returnedBanner}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color={COLORS.foundText}
                />
                <Text style={styles.returnedBannerText}>
                  This found item has already been returned.
                </Text>
              </View>
            ) : null}
          </>
        )}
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
          <ScrollView
            contentContainerStyle={styles.modalScroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View style={styles.modalTitleWrap}>
                  <Text style={styles.modalTitle}>Claim This Item</Text>
                  <Text style={styles.modalSubtitle}>
                    Explain how you can verify ownership. You can also attach an
                    optional proof photo.
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={closeClaimModal}
                  disabled={submittingClaim}
                  accessibilityLabel="Close claim dialog"
                >
                  <Ionicons name="close" size={18} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>

              <Text style={styles.modalLabel}>Ownership Proof *</Text>
              <TextInput
                style={[
                  styles.modalInput,
                  claimError ? styles.modalInputError : null,
                ]}
                placeholder="Describe a unique mark, sticker, serial detail, or contents..."
                placeholderTextColor={COLORS.textMuted}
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
                Minimum 10 characters · Avoid sharing CNIC or phone numbers.
              </Text>

              <ImagePickerField
                label="Proof Photo"
                helperText="Optional · Old photo, receipt, or matching detail (max 5 MB)"
                image={claimImage}
                onChange={(img) => {
                  setClaimImage(img);
                  if (claimError) {
                    setClaimError('');
                  }
                }}
                disabled={submittingClaim}
                uploading={submittingClaim && Boolean(claimImage)}
                compact
              />

              {claimError ? (
                <View style={styles.modalErrorBanner}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={15}
                    color={COLORS.danger}
                  />
                  <Text style={styles.modalErrorText}>{claimError}</Text>
                </View>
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
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      <ImageViewerModal
        visible={Boolean(viewerImage)}
        imageUrl={viewerImage?.url}
        title={viewerImage?.title}
        onClose={() => setViewerImage(null)}
      />
    </View>
  );
}

function InfoRow({ icon, label, value, last = false }) {
  return (
    <View style={[styles.infoRow, last && styles.lastInfoRow]}>
      <View style={styles.infoLabelWrap}>
        <Ionicons name={icon} size={15} color={COLORS.primary} />
        <Text style={styles.infoLabel}>{label}</Text>
      </View>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingBottom: 22,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: COLORS.textOnPrimaryMuted,
    fontSize: 12,
    marginTop: 3,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  stateCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stateText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 12,
  },
  missingIconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  missingTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  missingText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  heroImage: {
    width: '100%',
    height: 230,
    backgroundColor: COLORS.surfaceAlt,
  },
  zoomHintPill: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(10, 28, 28, 0.72)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  zoomHintText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  heroPlaceholder: {
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  heroPlaceholderIcon: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.card,
  },
  heroPlaceholderText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  heroBody: {
    padding: 18,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  itemName: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
  },
  categoryText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 10,
  },
  sectionTitleNoMargin: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    flexShrink: 1,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 18,
    marginTop: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceAlt,
    gap: 12,
  },
  lastInfoRow: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  infoLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  infoValue: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'right',
  },
  claimCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 18,
    marginTop: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  claimHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  claimDescription: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
  },
  proofThumbWrap: {
    marginTop: 12,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  proofThumb: {
    width: '100%',
    height: 165,
    backgroundColor: COLORS.surfaceAlt,
  },
  proofOverlayLabel: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(10, 28, 28, 0.72)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  proofOverlayText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  claimDate: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 10,
  },
  contactBox: {
    marginTop: 16,
    padding: 14,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  contactTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  contactIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactTitle: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '800',
  },
  contactLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contactDetails: {
    gap: 3,
  },
  contactName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  contactEmail: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '800',
  },
  contactHint: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },
  pendingClaimsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.pendingBg,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
    paddingHorizontal: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: COLORS.pendingBorder,
  },
  pendingClaimsBannerText: {
    flex: 1,
    color: COLORS.pendingText,
    fontSize: 12,
    fontWeight: '700',
  },
  ownerActions: {
    marginTop: 16,
    gap: 10,
  },
  primaryButton: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.primary,
    minHeight: 52,
    paddingHorizontal: 20,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.card,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  deleteButton: {
    flexDirection: 'row',
    gap: 7,
    backgroundColor: COLORS.dangerSoft,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    minHeight: 50,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.65,
  },
  returnedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.foundBg,
    borderWidth: 1,
    borderColor: COLORS.foundBorder,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
    paddingHorizontal: 16,
    marginTop: 14,
  },
  returnedBannerText: {
    color: COLORS.foundText,
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
  },
  claimButton: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.primary,
    minHeight: 54,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    ...SHADOWS.card,
  },
  claimButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
  },
  modalScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 28,
  },
  modalCard: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.elevated,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 14,
  },
  modalTitleWrap: {
    flex: 1,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '800',
  },
  modalSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  modalLabel: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 7,
  },
  modalInput: {
    height: 105,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 13,
    paddingTop: 11,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  modalInputError: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerSoft,
  },
  modalHelperText: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 6,
  },
  modalErrorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: COLORS.dangerSoft,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 12,
  },
  modalErrorText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: 12,
    lineHeight: 17,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  modalCancelButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCancelText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  modalSubmitButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSubmitText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
