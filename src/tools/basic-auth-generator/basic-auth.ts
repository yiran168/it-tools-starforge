import { textToBase64 } from '@/utils/base64';

function containsControl(value: string) {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code < 32 || code === 127) {
      return true;
    }
  }
  return false;
}

export function basicAuthorizationToken(username: string, password: string) {
  // RFC 7617: a colon separates the user-id from the password.
  if (username.includes(':') || containsControl(username) || containsControl(password)) {
    return undefined;
  }
  return textToBase64(`${username}:${password}`);
}
