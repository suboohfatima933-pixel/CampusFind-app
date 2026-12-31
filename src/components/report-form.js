import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReports } from '../context/reports-context';
import ImagePickerField from './image-picker-field';
import options from '../data/options.json';
import { validateReportForm } from '../utils/validation';
import {
  COLORS,
  GRADIENTS,
  RADIUS,
  SHADOWS,
  getCategoryIonicon,
} from '../constants/campus-theme';

const { categories, locations } = options;

export default function ReportForm() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addReport } = useReports();

  const [type, setType] = useState('Lost');
  const [itemName, setItemName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);

  const clearFieldError = (field) => {
    setSubmitError('');
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async () => {
    if (submitting) {
      return;
    }

    const result = validateReportForm({
      itemName,
      description,
      category,
      location,
      date,
    });

    if (!result.isValid) {
      setErrors(result.errors);
      setSubmitError('');
      return;
    }

    setErrors({});
    setSubmitError('');
    Keyboard.dismiss();
    setSubmitting(true);

    try {
      const response = await addReport({
        type,
        name: itemName,
        description,
        category,
        location,
        date,
        image: selectedImage,
      });

      if (response.error) {
        setSubmitError(response.error);
        return;
      }

      setSuccessVisible(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    if (submitting) {
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  const handleDone = () => {
    setSuccessVisible(false);
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  const renderOptions = (items, selected, onSelect, withIcons = false) => (
    <View style={styles.optionsContainer}>
      {items.map((item) => {
        const isActive = selected === item;
        return (
          <TouchableOpacity
            key={item}
            style={[styles.option, isActive && styles.selectedOption]}
            onPress={() => onSelect(item)}
            disabled={submitting}
            activeOpacity={0.8}
          >
            {withIcons ? (
              <Ionicons
                name={getCategoryIonicon(item)}
                size={14}
                color={isActive ? COLORS.textOnPrimary : COLORS.textSecondary}
              />
            ) : null}
            <Text
              style={[
                styles.optionText,
                isActive && styles.selectedOptionText,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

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
          disabled={submitting}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>New Report</Text>
          <Text style={styles.headerSubtitle}>
            Share details to help reunite items faster
          </Text>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 28, 36) },
          ]}
        >
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Report Type</Text>
            <View style={styles.typeContainer}>
              {[
                {
                  key: 'Lost',
                  label: 'I Lost an Item',
                  icon: 'alert-circle-outline',
                  activeBg: COLORS.lostBg,
                  activeBorder: COLORS.lostText,
                  activeText: COLORS.lostText,
                },
                {
                  key: 'Found',
                  label: 'I Found an Item',
                  icon: 'checkmark-circle-outline',
                  activeBg: COLORS.foundBg,
                  activeBorder: COLORS.foundText,
                  activeText: COLORS.foundText,
                },
              ].map((option) => {
                const isActive = type === option.key;
                return (
                  <TouchableOpacity
                    key={option.key}
                    style={[
                      styles.typeButton,
                      isActive && {
                        backgroundColor: option.activeBg,
                        borderColor: option.activeBorder,
                      },
                    ]}
                    onPress={() => setType(option.key)}
                    disabled={submitting}
                    activeOpacity={0.82}
                  >
                    <Ionicons
                      name={option.icon}
                      size={18}
                      color={isActive ? option.activeText : COLORS.textMuted}
                    />
                    <Text
                      style={[
                        styles.typeButtonText,
                        isActive && { color: option.activeText },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Item Name</Text>
            <TextInput
              style={[styles.input, errors.itemName && styles.inputError]}
              placeholder="e.g., Black Leather Wallet"
              placeholderTextColor={COLORS.textMuted}
              value={itemName}
              maxLength={80}
              editable={!submitting}
              onChangeText={(value) => {
                setItemName(value);
                clearFieldError('itemName');
              }}
            />
            {errors.itemName ? (
              <Text style={styles.errorText}>{errors.itemName}</Text>
            ) : null}

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[
                styles.input,
                styles.descriptionInput,
                errors.description && styles.inputError,
              ]}
              placeholder="Color, brand, distinguishing marks..."
              placeholderTextColor={COLORS.textMuted}
              value={description}
              maxLength={500}
              editable={!submitting}
              onChangeText={(value) => {
                setDescription(value);
                clearFieldError('description');
              }}
              multiline
              textAlignVertical="top"
            />
            <View style={styles.helperRow}>
              <Ionicons
                name="information-circle-outline"
                size={13}
                color={COLORS.textMuted}
              />
              <Text style={styles.helperText}>
                Avoid private numbers such as CNIC or phone numbers.
              </Text>
            </View>
            {errors.description ? (
              <Text style={styles.errorText}>{errors.description}</Text>
            ) : null}

            <Text style={styles.label}>Category</Text>
            {renderOptions(
              categories,
              category,
              (value) => {
                setCategory(value);
                clearFieldError('category');
              },
              true
            )}
            {errors.category ? (
              <Text style={styles.errorText}>{errors.category}</Text>
            ) : null}

            <Text style={styles.label}>Campus Location</Text>
            {renderOptions(locations, location, (value) => {
              setLocation(value);
              clearFieldError('location');
            })}
            {errors.location ? (
              <Text style={styles.errorText}>{errors.location}</Text>
            ) : null}

            <Text style={styles.label}>Date {type === 'Lost' ? 'Lost' : 'Found'}</Text>
            <View
              style={[
                styles.dateInputRow,
                errors.date && styles.inputError,
              ]}
            >
              <Ionicons
                name="calendar-outline"
                size={18}
                color={COLORS.textMuted}
              />
              <TextInput
                style={styles.dateInput}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={COLORS.textMuted}
                value={date}
                editable={!submitting}
                onChangeText={(value) => {
                  setDate(value);
                  clearFieldError('date');
                }}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
              />
            </View>
            {errors.date ? (
              <Text style={styles.errorText}>{errors.date}</Text>
            ) : null}

            <ImagePickerField
              label="Item Photo"
              helperText="Optional · Clear photos help identify the item faster (max 5 MB)"
              image={selectedImage}
              onChange={(img) => {
                setSelectedImage(img);
                setSubmitError('');
              }}
              disabled={submitting}
              uploading={submitting && Boolean(selectedImage)}
            />

            {submitError ? (
              <View style={styles.submitErrorBanner}>
                <Ionicons
                  name="alert-circle-outline"
                  size={17}
                  color={COLORS.danger}
                />
                <Text style={styles.submitErrorText}>{submitError}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={[
                styles.submitButton,
                submitting && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={submitting}
              activeOpacity={0.88}
            >
              {submitting ? (
                <>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text style={styles.submitButtonText}>
                    {selectedImage ? 'Uploading & Saving...' : 'Submitting...'}
                  </Text>
                </>
              ) : (
                <>
                  <Ionicons name="paper-plane-outline" size={17} color="#FFFFFF" />
                  <Text style={styles.submitButtonText}>Submit Report</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={successVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={handleDone}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.successCard}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark" size={36} color="#FFFFFF" />
            </View>

            <Text style={styles.successTitle}>
              {type === 'Lost' ? 'Lost Report Posted' : 'Found Report Posted'}
            </Text>

            <Text style={styles.successMessage}>
              {type === 'Lost'
                ? 'Your lost item report has been saved and is now visible on CampusFind Home.'
                : 'Thank you for helping out! Your found item report is now live for students to check.'}
            </Text>

            <TouchableOpacity
              style={styles.doneButton}
              onPress={handleDone}
              activeOpacity={0.88}
            >
              <Text style={styles.doneButtonText}>Back to Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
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
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 6,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 7,
    paddingVertical: 13,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  typeButtonText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  label: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 17,
  },
  input: {
    minHeight: 49,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  descriptionInput: {
    height: 102,
    paddingTop: 12,
  },
  dateInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 49,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    backgroundColor: COLORS.background,
  },
  dateInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 11,
  },
  inputError: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerSoft,
  },
  helperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  helperText: {
    flex: 1,
    color: COLORS.textMuted,
    fontSize: 11,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    marginTop: 6,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selectedOption: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  optionText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  selectedOptionText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  submitErrorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.dangerSoft,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 18,
  },
  submitErrorText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: 12,
    lineHeight: 18,
  },
  submitButton: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.primary,
    minHeight: 52,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
    ...SHADOWS.card,
  },
  submitButtonDisabled: {
    opacity: 0.72,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  successCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.elevated,
  },
  successIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.foundText,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  successTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 10,
  },
  successMessage: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 22,
  },
  doneButton: {
    width: '100%',
    minHeight: 50,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
