
import React, { useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReports } from '../context/reports-context';
import options from '../data/options.json';
import { validateReportForm } from '../utils/validation';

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
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  const handleDone = () => {
    setSuccessVisible(false);
    handleBack();
  };

  const renderOptions = (items, selected, onSelect) => (
    <View style={styles.optionsContainer}>
      {items.map((item) => (
        <TouchableOpacity
          key={item}
          style={[
            styles.option,
            selected === item && styles.selectedOption,
          ]}
          onPress={() => onSelect(item)}
        >
          <Text
            style={[
              styles.optionText,
              selected === item && styles.selectedOptionText,
            ]}
          >
            {item}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 30) },
        ]}
      >
        <View style={[styles.header, { paddingTop: insets.top + 18 }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
          >
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>

          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Report an Item</Text>
            <Text style={styles.headerSubtitle}>
              Help your campus community
            </Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Report Type</Text>

          <View style={styles.typeContainer}>
            {['Lost', 'Found'].map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.typeButton,
                  type === item && styles.activeTypeButton,
                ]}
                onPress={() => setType(item)}
              >
                <Text
                  style={[
                    styles.typeButtonText,
                    type === item && styles.activeTypeButtonText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Item Name</Text>
          <TextInput
            style={[styles.input, errors.itemName && styles.inputError]}
            placeholder="Enter item name"
            placeholderTextColor="#94A3B8"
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
            placeholder="Describe the item..."
            placeholderTextColor="#94A3B8"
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
          <Text style={styles.helperText}>
            Please avoid including private numbers such as CNIC or phone numbers.
          </Text>
          {errors.description ? (
            <Text style={styles.errorText}>{errors.description}</Text>
          ) : null}

          <Text style={styles.label}>Category</Text>
          {renderOptions(categories, category, (value) => {
            setCategory(value);
            clearFieldError('category');
          })}
          {errors.category ? (
            <Text style={styles.errorText}>{errors.category}</Text>
          ) : null}

          <Text style={styles.label}>Location</Text>
          {renderOptions(locations, location, (value) => {
            setLocation(value);
            clearFieldError('location');
          })}
          {errors.location ? (
            <Text style={styles.errorText}>{errors.location}</Text>
          ) : null}

          <Text style={styles.label}>Date</Text>
          <TextInput
            style={[styles.input, errors.date && styles.inputError]}
            placeholder="DD/MM/YYYY"
            placeholderTextColor="#94A3B8"
            value={date}
            editable={!submitting}
            onChangeText={(value) => {
              setDate(value);
              clearFieldError('date');
            }}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
          />
          {errors.date ? (
            <Text style={styles.errorText}>{errors.date}</Text>
          ) : null}

          {submitError ? (
            <View style={styles.submitErrorBanner}>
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
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>Submit Report</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.footerText}>
          CampusFind · University Lost & Found
        </Text>
      </ScrollView>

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
              <Text style={styles.checkmark}>✓</Text>
            </View>

            <Text style={styles.successTitle}>
              {type === 'Lost'
                ? 'Lost Item Report Submitted!'
                : 'Found Item Report Submitted!'}
            </Text>

            <Text style={styles.successMessage}>
              {type === 'Lost'
                ? 'Your lost item report has been saved and is now visible on Home.'
                : 'Thank you for reporting this found item. Your report has been saved and is now visible on Home.'}
            </Text>

            <TouchableOpacity
              style={styles.doneButton}
              onPress={handleDone}
              activeOpacity={0.85}
            >
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  scrollContent: {
    paddingBottom: 30,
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
  formCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 18,
    marginTop: 22,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: {
    color: '#172554',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 23,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 13,
    alignItems: 'center',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  activeTypeButton: {
    backgroundColor: '#1E3A8A',
    borderColor: '#1E3A8A',
  },
  typeButtonText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '700',
  },
  activeTypeButtonText: {
    color: '#FFFFFF',
  },
  label: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 9,
    marginTop: 17,
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 11,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#172554',
    backgroundColor: '#FFFFFF',
  },
  descriptionInput: {
    height: 105,
    paddingTop: 13,
  },
  inputError: {
    borderColor: '#DC2626',
  },
  helperText: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 6,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 6,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  option: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  selectedOption: {
    backgroundColor: '#DBEAFE',
    borderColor: '#1E3A8A',
  },
  optionText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
  },
  selectedOptionText: {
    color: '#1E3A8A',
  },
  submitErrorBanner: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 18,
  },
  submitErrorText: {
    color: '#B91C1C',
    fontSize: 12,
    lineHeight: 18,
  },
  submitButton: {
    backgroundColor: '#1E3A8A',
    minHeight: 54,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  footerText: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
  },
  successCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 25,
    paddingTop: 30,
    paddingBottom: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#1E3A8A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '700',
  },
  successTitle: {
    color: '#172554',
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 12,
  },
  successMessage: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 25,
  },
  doneButton: {
    width: '100%',
    minHeight: 52,
    backgroundColor: '#1E3A8A',
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
