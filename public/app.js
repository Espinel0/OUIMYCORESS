// app.js — Router principal de l'application

let currentUser = null;
let currentTab = 'feed';

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
  AuthManager.onAuthChange(async (user) => {
    if (user) {
      currentUser = user;
      window.currentUser = user;
      // Charger données Firestore
      const snap = await db.collection('users').doc(user.uid).get();
      window.currentUserData = snap.data() || {};
      showApp();
    } else {
      currentUser = null;
      window.currentUser = null;
      showAuth();
    }
  });
});

function showApp() {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app-screen').style.display = 'flex';
  switchTab('feed');
  NotificationsManager.init();
}

function showAuth() {
  document.getElementById('auth-screen').style.display = 'flex';
  document.getElementById('app-screen').style.display = 'none';
}

function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`.nav-btn[data-tab="${tab}"]`)?.classList.add('active');
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.getElementById(`tab-${tab}`)?.classList.add('active');

  if (tab === 'feed') FeedManager.load();
  if (tab === 'chat') ChatManager.loadConversations();
  if (tab === 'notifications') NotificationsManager.render();
  if (tab === 'profile') ProfileManager.load();
}

window.switchTab = switchTab;

// ---- AUTH FORM HANDLERS ----
function showLoginForm() {
  document.getElementById('login-form').style.display = 'block';
  document.getElementById('register-form').style.display = 'none';
  document.getElementById('recovery-form').style.display = 'none';
}
function showRegisterForm() {
  document.getElementById('login-form').style.display = 'none';
  document.getElementById('register-form').style.display = 'block';
  document.getElementById('recovery-form').style.display = 'none';
}
function showRecoveryForm() {
  document.getElementById('login-form').style.display = 'none';
  document.getElementById('register-form').style.display = 'none';
  document.getElementById('recovery-form').style.display = 'block';
}

async function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value.trim();
  const btn = document.getElementById('login-btn');
  setLoading(btn, true);
  try {
    await AuthManager.login(email, password);
  } catch (e) {
    showToast(e.message, 'error');
  }
  setLoading(btn, false);
}

async function handleRegister() {
  const username = document.getElementById('reg-username').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value.trim();
  const btn = document.getElementById('register-btn');
  setLoading(btn, true);
  try {
    await AuthManager.register(email, password, username);
  } catch (e) {
    showToast(e.message, 'error');
  }
  setLoading(btn, false);
}

async function handleSendCode() {
  const email = document.getElementById('rec-email').value.trim();
  try {
    await AuthManager.sendRecoveryCode(email);
    document.getElementById('recovery-step2').style.display = 'block';
    showToast('Code envoyé à ' + email, 'success');
  } catch (e) {
    showToast(e.message, 'error');
  }
}

async function handleVerifyCode() {
  const email = document.getElementById('rec-email').value.trim();
  const code = document.getElementById('rec-code').value.trim();
  const newPass = document.getElementById('rec-newpass').value.trim();
  try {
    await AuthManager.verifyAndReset(email, code, newPass);
    showToast('Un email de réinitialisation a été envoyé !', 'success');
    showLoginForm();
  } catch (e) {
    showToast(e.message, 'error');
  }
}

// Utils
function setLoading(btn, loading) {
  btn.disabled = loading;
  btn.textContent = loading ? '...' : btn.dataset.label || btn.textContent;
}

function showToast(msg, type = 'info') {
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.textContent = msg;
  document.getElementById('toast-container').appendChild(t);
  setTimeout(() => t.remove(), 3500);
}
window.showToast = showToast;

window.showLoginForm = showLoginForm;
window.showRegisterForm = showRegisterForm;
window.showRecoveryForm = showRecoveryForm;
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.handleSendCode = handleSendCode;
window.handleVerifyCode = handleVerifyCode;
