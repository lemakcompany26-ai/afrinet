export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase().replace(/^@/, "");
}

export function validateEmail(value: string): string | null {
  const email = normalizeEmail(value);
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email) return "Enter your email address.";
  if (!pattern.test(email)) return "Enter a valid email address.";

  return null;
}

export function validatePassword(value: string): string | null {
  if (!value) return "Enter a password.";
  if (value.length < 8) return "Use at least 8 characters.";
  if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) {
    return "Include at least one letter and one number.";
  }

  return null;
}

export function validateFullName(value: string): string | null {
  const name = value.trim();

  if (name.length < 2) return "Enter your full name.";
  if (name.length > 80) return "Your name is too long.";

  return null;
}

export function validateUsername(value: string): string | null {
  const username = normalizeUsername(value);

  if (username.length < 3) return "Username must have at least 3 characters.";
  if (username.length > 24) return "Username must not exceed 24 characters.";
  if (!/^[a-z0-9_]+$/.test(username)) {
    return "Use only lowercase letters, numbers and underscores.";
  }

  return null;
}
