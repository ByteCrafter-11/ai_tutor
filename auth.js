// Simple client-side auth helper (demo only).
// Stores users in localStorage key "spm_users" as { username: passwordHash }.
// Stores current session in "spm_session" as { username, token }.
//
// Not secure — intended for local demos only.

async function authHash(password) {
  try {
    if (window.crypto && crypto.subtle) {
      const enc = new TextEncoder();
      const buf = await crypto.subtle.digest('SHA-256', enc.encode(password));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {
    console.warn('Subtle crypto failed, falling back to btoa');
  }
  return btoa(password);
}

function authGetRawUsers() {
  try {
    const raw = localStorage.getItem('spm_users') || '{}';
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function authSaveUsers(users) {
  localStorage.setItem('spm_users', JSON.stringify(users));
}

async function authRegister(username, password) {
  const users = authGetRawUsers();
  if (users[username]) throw new Error('Username already exists.');
  const hash = await authHash(password);
  users[username] = hash;
  authSaveUsers(users);
  // create session
  authSetSession({ username, token: generateToken() });
  return true;
}

async function authLogin(username, password) {
  const users = authGetRawUsers();
  const stored = users[username];
  if (!stored) return false;
  const hash = await authHash(password);
  if (hash === stored) {
    authSetSession({ username, token: generateToken() });
    return true;
  }
  return false;
}

function authLogout() {
  localStorage.removeItem('spm_session');
  // redirect to login page
  window.location.href = 'login.html';
}

function authSetSession(sess) {
  localStorage.setItem('spm_session', JSON.stringify(sess));
}

function authGetSession() {
  try {
    return JSON.parse(localStorage.getItem('spm_session') || 'null');
  } catch {
    return null;
  }
}

function authGetUsers() {
  return Promise.resolve(authGetRawUsers());
}

function generateToken() {
  // simple random token
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// Expose a few helpers to the global scope for index.html usage
window.authHash = authHash;
window.authRegister = authRegister;
window.authLogin = authLogin;
window.authLogout = authLogout;
window.authGetSession = authGetSession;
window.authGetUsers = authGetUsers;
window.authSaveUsers = authSaveUsers;