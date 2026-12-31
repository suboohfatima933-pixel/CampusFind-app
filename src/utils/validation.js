const UNIVERSITY_EMAIL_DOMAIN = '@pucit.edu.pk';
const MIN_PASSWORD_LENGTH = 6;

export function validateFullName(value) {
  const trimmed = String(value || '').trim();

  if (!trimmed) {
    return 'Full name is required.';
  }

  if (trimmed.length < 2) {
    return 'Please enter at least 2 characters.';
  }

  return '';
}

export function validateEmail(value) {
  const trimmed = String(value || '').trim().toLowerCase();

  if (!trimmed) {
    return 'Email address is required.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmed)) {
    return 'Please enter a valid email address.';
  }

  if (!trimmed.endsWith(UNIVERSITY_EMAIL_DOMAIN)) {
    return `Please use your university email (${UNIVERSITY_EMAIL_DOMAIN}).`;
  }

  return '';
}

export function validatePassword(value, { isLogin = true } = {}) {
  const raw = String(value || '');

  if (!raw.trim()) {
    return 'Password is required.';
  }

  if (!isLogin && raw.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  return '';
}

export function validateAuthForm({ isLogin, name, email, password }) {
  const errors = {};

  if (!isLogin) {
    const nameError = validateFullName(name);
    if (nameError) {
      errors.name = nameError;
    }
  }

  const emailError = validateEmail(email);
  if (emailError) {
    errors.email = emailError;
  }

  const passwordError = validatePassword(password, { isLogin });
  if (passwordError) {
    errors.password = passwordError;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateReportDate(value) {
  const trimmed = String(value || '').trim();

  if (!trimmed) {
    return 'Date is required.';
  }

  const match = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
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

  return '';
}

export function validateReportForm({
  itemName,
  description,
  category,
  location,
  date,
}) {
  const errors = {};

  if (!String(itemName || '').trim()) {
    errors.itemName = 'Item name is required.';
  }

  if (!String(description || '').trim()) {
    errors.description = 'Description is required.';
  }

  if (!category) {
    errors.category = 'Please select a category.';
  }

  if (!location) {
    errors.location = 'Please select a campus location.';
  }

  const dateError = validateReportDate(date);
  if (dateError) {
    errors.date = dateError;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateClaimDescription(value) {
  const trimmed = String(value || '').trim();

  if (!trimmed) {
    return 'Please describe how this item belongs to you.';
  }

  if (trimmed.length < 10) {
    return 'Please enter at least 10 characters with details proving ownership.';
  }

  if (trimmed.length > 500) {
    return 'Claim description must be 500 characters or fewer.';
  }

  return '';
}
