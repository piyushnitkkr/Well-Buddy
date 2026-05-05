// ── Validators ───────────────────────────────────────────────────────────────

export const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const isValidPassword = (password: string): boolean =>
  password.length >= 6;

export const isStrongPassword = (password: string): boolean =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password);

export const isValidName = (name: string): boolean =>
  name.trim().length >= 2;

export const isValidAge = (age: string): boolean => {
  const n = parseInt(age, 10);
  return !isNaN(n) && n >= 1 && n <= 120;
};

export const isValidWeight = (weight: string): boolean => {
  const n = parseFloat(weight);
  return !isNaN(n) && n >= 1 && n <= 500;
};

export const isValidHeight = (height: string): boolean => {
  const n = parseFloat(height);
  return !isNaN(n) && n >= 50 && n <= 300;
};

export const isValidTime = (time: string): boolean =>
  /^\d{2}:\d{2}$/.test(time);

export const isValidPhone = (phone: string): boolean =>
  /^[6-9]\d{9}$/.test(phone.trim()); // Indian phone numbers

// ── Form field validators (return error string or null) ─────────────────────

export const validateEmail = (email: string): string | null => {
  if (!email.trim()) return 'Email is required';
  if (!isValidEmail(email)) return 'Enter a valid email address';
  return null;
};

export const validatePassword = (password: string): string | null => {
  if (!password) return 'Password is required';
  if (!isValidPassword(password)) return 'Password must be at least 6 characters';
  return null;
};

export const validateConfirmPassword = (password: string, confirm: string): string | null => {
  if (!confirm) return 'Please confirm your password';
  if (password !== confirm) return 'Passwords do not match';
  return null;
};

export const validateName = (name: string): string | null => {
  if (!name.trim()) return 'Name is required';
  if (!isValidName(name)) return 'Name must be at least 2 characters';
  return null;
};

export const validateMedicineName = (name: string): string | null => {
  if (!name.trim()) return 'Medicine name is required';
  if (name.trim().length < 2) return 'Name too short';
  return null;
};
