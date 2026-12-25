// The signed-in admin and their login token, kept in this browser. Every tab shares the same copy
const SESSION_KEY = "ER-session";

// Tells AdminGuard in this tab. Other tabs hear about it through the browser's "storage" event
export const SESSION_ENDED = "er-session-ended";

// { token, user }, or null when nobody is signed in
export function getSession() {
  return JSON.parse(localStorage.getItem(SESSION_KEY));
}

export function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

// The server no longer accepts this login: AdminGuard opens the login page
export function endSession() {
  clearSession();
  window.dispatchEvent(new Event(SESSION_ENDED));
}
