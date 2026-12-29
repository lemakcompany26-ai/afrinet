
export function readableAuthError(message: string): string {
  const value = (message || "").toLowerCase();

  if (
    value.includes("over_email_send_rate_limit") ||
    value.includes("email rate limit exceeded")
  ) {
    return "AFRINET registration emails have temporarily reached their sending limit. Your account may already have been created. Check your inbox and spam folder for the verification email. Please avoid submitting registration repeatedly.";
  }

  if (
    value.includes("over_request_rate_limit") ||
    value.includes("too many requests")
  ) {
    return "Too many requests have been made. Please wait before trying again.";
  }

  if (value.includes("invalid login credentials")) {
    return "The email or password is incorrect.";
  }

  if (value.includes("email not confirmed")) {
    return "Please verify your email before signing in.";
  }

  if (value.includes("user already registered")) {
    return "An account with this email already exists. Try signing in.";
  }

  if (value.includes("duplicate key") && value.includes("username")) {
    return "That username is already taken. Please choose another.";
  }

  if (value.includes("password")) {
    return "Your password could not be accepted. Check the password requirements.";
  }

  if (value.includes("email_address_not_authorized")) {
    return "Email delivery is not configured for this address yet. Please contact AFRINET support.";
  }

  if (value.includes("network") || value.includes("fetch")) {
    return "Connection problem. Check your internet and try again.";
  }

  return message || "Something went wrong. Please try again.";
}
