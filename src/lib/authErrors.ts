export function readableAuthError(message: string): string {
  const value = message.toLowerCase();

  if (value.includes("invalid login credentials")) {
    return "The email or password is incorrect.";
  }

  if (value.includes("email not confirmed")) {
    return "Please verify your email before signing in.";
  }

  if (value.includes("user already registered")) {
    return "An account with this email already exists. Try signing in.";
  }

  if (value.includes("password")) {
    return "Your password could not be accepted. Check the password requirements.";
  }

  if (value.includes("rate limit")) {
    return "Too many attempts. Please wait a little and try again.";
  }

  if (value.includes("username")) {
    return "That username may already be in use. Try another one.";
  }

  if (value.includes("network") || value.includes("fetch")) {
    return "Connection problem. Check your internet and try again.";
  }

  return message || "Something went wrong. Please try again.";
}
