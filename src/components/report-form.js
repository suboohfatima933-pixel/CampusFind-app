
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import options from '../data/options.json';

const { categories, locations } = options;

const validateDate = (value) => {
  const match = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (!match) {
    return 'Please enter the date in DD/MM/YYYY format.';
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  const enteredDate = new Date(year, month - 1, day);

  if (
    enteredDate.getFullYear() !== year ||
    enteredDate.getMonth() !== month - 1 ||
    enteredDate.getDate() !== day
  ) {
    return 'Please enter a valid calendar date.';
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  enteredDate.setHours(0, 0, 0, 0);

  if (enteredDate > today) {
    return 'Future dates are not allowed. Please enter today or a past date.';
  }

  return null;
};

export default function ReportForm() {
  const router = useRouter();

  const [type, setType] = useState('Lost');
  const [itemName, setItemName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [successVisible, setSuccessVisible] = useState(false);

  const handleSubmit = () => {
    if (
      !itemName.trim() ||
      !description.trim() ||
      !category ||
      !location ||
      !date.trim()
    ) {
      Keyboard.dismiss();
      Alert.alert(
        'Missing Information',
        'Please complete all fields before submitting.'
      );
      return;
    }

    const dateError = validateDate(date);

    if (dateError) {
      Keyboard.dismiss();
      Alert.alert('Invalid Date', dateError);
      return;
    }

    Keyboard.dismiss();
    setSuccessVisible(true);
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
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
          >
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>

          <View>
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
            style={styles.input}
            placeholder="Enter item name"
            placeholderTextColor="#94A3B8"
            value={itemName}
            onChangeText={setItemName}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.descriptionInput]}
            placeholder="Describe the item..."
            placeholderTextColor="#94A3B8"
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
          />

          <Text style={styles.label}>Category</Text>
          {renderOptions(categories, category, setCategory)}

          <Text style={styles.label}>Location</Text>
          {renderOptions(locations, location, setLocation)}

          <Text style={styles.label}>Date</Text>
          <TextInput
            style={styles.input}
            placeholder="DD/MM/YYYY"
            placeholderTextColor="#94A3B8"
            value={date}
            onChangeText={setDate}
            keyboardType="numbers-and-punctuation"
          />

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            activeOpacity={0.85}
          >
            <Text style={styles.submitButtonText}>Submit Report</Text>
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
                ? 'Your lost item report has been submitted successfully. We hope you find your item soon!'
                : 'Thank you for reporting this found item. Your report has been submitted successfully!'}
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
    paddingTop: 55,
    paddingBottom: 28,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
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
  submitButton: {
    backgroundColor: '#1E3A8A',
    minHeight: 54,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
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
