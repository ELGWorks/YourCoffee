const SESSION_KEY = "yourcoffee-admin";

// DEMO ONLY. This runs in the browser, so anyone can read these values in the
// page source. A real app must check credentials on the server (hashed
// password, httpOnly session cookie) and protect the admin routes there.
const DEMO_USER = "admin";
const DEMO_PASSWORD = "1234";

export function adminLogin(username: string, password: string): boolean {
  if (username === DEMO_USER && password === DEMO_PASSWORD) {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore storage errors
    }
    return true;
  }
  return false;
}

// sessionStorage: the login ends when the tab is closed.
export function isAdminLoggedIn(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function adminLogout(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}