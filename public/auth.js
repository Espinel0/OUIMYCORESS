// auth.js — Authentification (connexion, inscription, récupération)

const AuthManager = {
  // Inscription
  async register(email, password, username) {
    if (!/^\d{6}$/.test(password)) throw new Error('Le mot de passe doit être exactement 6 chiffres.');
    const cred = await auth.createUserWithEmailAndPassword(email, password);
    await cred.user.updateProfile({ displayName: username });
    await db.collection('users').doc(cred.user.uid).set({
      uid: cred.user.uid,
      username,
      email,
      photoURL: '',
      bio: '',
      friends: [],
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    return cred.user;
  },

  // Connexion
  async login(email, password) {
    if (!/^\d{6}$/.test(password)) throw new Error('Le mot de passe doit être 6 chiffres.');
    const cred = await auth.signInWithEmailAndPassword(email, password);
    return cred.user;
  },

  // Déconnexion
  async logout() {
    await auth.signOut();
    window.location.reload();
  },

  // Envoyer code de récupération
  async sendRecoveryCode(email) {
    const res = await fetch('/api/send-recovery-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  // Vérifier code puis reset password via Firebase
  async verifyAndReset(email, code, newPassword) {
    if (!/^\d{6}$/.test(newPassword)) throw new Error('Le nouveau mot de passe doit être 6 chiffres.');
    const res = await fetch('/api/verify-recovery-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    // Firebase: envoyer email de reset (méthode native)
    await auth.sendPasswordResetEmail(email);
    return true;
  },

  // Observer auth state
  onAuthChange(callback) {
    return auth.onAuthStateChanged(callback);
  },
};

window.AuthManager = AuthManager;
