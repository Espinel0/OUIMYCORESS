// profile.js — Profil utilisateur

const ProfileManager = {
  async load() {
    const user = currentUser;
    const snap = await db.collection('users').doc(user.uid).get();
    const data = snap.data() || {};

    document.getElementById('profile-avatar').src =
      user.photoURL || data.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.username || 'U')}&background=c8ff00&color=0a0a0f&size=128`;
    document.getElementById('profile-username').textContent = data.username || user.displayName || 'Utilisateur';
    document.getElementById('profile-email').textContent = user.email || '';
    document.getElementById('edit-username').value = data.username || '';

    // Charger les publications
    this.loadMyPosts(user.uid);
    // Charger photos de profil précédentes
    this.loadPreviousPhotos(user.uid);
  },

  async loadMyPosts(uid) {
    const container = document.getElementById('my-posts-grid');
    container.innerHTML = '<div class="loader"></div>';
    const snap = await db.collection('posts')
      .where('authorId', '==', uid)
      .orderBy('createdAt', 'desc')
      .get();
    container.innerHTML = '';
    if (snap.empty) { container.innerHTML = '<p class="empty-state">Aucune publication</p>'; return; }
    snap.forEach(doc => {
      const post = doc.data();
      const item = document.createElement('div');
      item.className = 'grid-item';
      if (post.type === 'photo') item.innerHTML = `<img src="${post.url}" onclick="openMedia('${post.url}','photo')">`;
      else if (post.type === 'video') item.innerHTML = `<video src="${post.url}"></video>`;
      else if (post.type === 'music') item.innerHTML = `<div class="grid-audio">🎵<br><small>${post.caption?.substring(0,20) || 'Audio'}</small></div>`;
      else item.innerHTML = `<div class="grid-text">${post.caption?.substring(0,60) || ''}</div>`;
      container.appendChild(item);
    });
  },

  async loadPreviousPhotos(uid) {
    const container = document.getElementById('prev-photos');
    container.innerHTML = '';
    try {
      const ref = storage.ref(`avatars/${uid}/history`);
      const list = await ref.listAll();
      for (const item of list.items.slice(-6)) {
        const url = await item.getDownloadURL();
        const img = document.createElement('img');
        img.src = url;
        img.className = 'prev-photo';
        img.onclick = () => this.setAvatar(url);
        container.appendChild(img);
      }
    } catch (e) { /* pas de photos précédentes */ }
  },

  async updateUsername() {
    const newName = document.getElementById('edit-username').value.trim();
    if (!newName) { showToast('Nom invalide', 'error'); return; }
    await currentUser.updateProfile({ displayName: newName });
    await db.collection('users').doc(currentUser.uid).update({ username: newName });
    document.getElementById('profile-username').textContent = newName;
    window.currentUserData.username = newName;
    showToast('Nom mis à jour !', 'success');
  },

  async uploadAvatar() {
    const file = document.getElementById('avatar-input').files[0];
    if (!file) return;
    const btn = document.getElementById('save-avatar-btn');
    btn.disabled = true;
    btn.textContent = 'Envoi...';
    try {
      const path = `avatars/${currentUser.uid}/${Date.now()}_${file.name}`;
      const ref = storage.ref(path);
      await ref.put(file);
      const url = await ref.getDownloadURL();
      await currentUser.updateProfile({ photoURL: url });
      await db.collection('users').doc(currentUser.uid).update({ photoURL: url });
      document.getElementById('profile-avatar').src = url;
      showToast('Photo de profil mise à jour !', 'success');
      this.loadPreviousPhotos(currentUser.uid);
    } catch (e) {
      showToast('Erreur : ' + e.message, 'error');
    }
    btn.disabled = false;
    btn.textContent = 'Enregistrer';
  },

  async setAvatar(url) {
    await currentUser.updateProfile({ photoURL: url });
    await db.collection('users').doc(currentUser.uid).update({ photoURL: url });
    document.getElementById('profile-avatar').src = url;
    showToast('Photo restaurée !', 'success');
  },
};

window.ProfileManager = ProfileManager;
