// upload.js — Gestion des uploads de médias

const UploadManager = {
  selectedFile: null,
  postType: 'text',

  init() {
    const dropzone = document.getElementById('dropzone');
    dropzone.addEventListener('click', () => document.getElementById('file-input').click());
    dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
    dropzone.addEventListener('drop', e => {
      e.preventDefault();
      dropzone.classList.remove('drag-over');
      const file = e.dataTransfer.files[0];
      if (file) this.handleFile(file);
    });

    document.getElementById('file-input').addEventListener('change', e => {
      if (e.target.files[0]) this.handleFile(e.target.files[0]);
    });
  },

  handleFile(file) {
    this.selectedFile = file;
    const preview = document.getElementById('file-preview');

    if (file.type.startsWith('image/')) {
      this.postType = 'photo';
      const url = URL.createObjectURL(file);
      preview.innerHTML = `<img src="${url}" style="max-height:200px;border-radius:8px;margin-top:12px;">`;
    } else if (file.type.startsWith('video/')) {
      this.postType = 'video';
      const url = URL.createObjectURL(file);
      preview.innerHTML = `<video src="${url}" controls style="max-height:200px;border-radius:8px;margin-top:12px;"></video>`;
    } else if (file.type.startsWith('audio/')) {
      this.postType = 'music';
      const url = URL.createObjectURL(file);
      preview.innerHTML = `<div style="margin-top:12px;display:flex;align-items:center;gap:12px;"><span style="font-size:32px;">🎵</span><audio src="${url}" controls></audio></div>`;
    } else {
      showToast('Format non supporté', 'error');
      this.selectedFile = null;
      return;
    }

    document.getElementById('dropzone').querySelector('p').textContent = file.name;
  },

  async publish() {
    const caption = document.getElementById('post-caption').value.trim();
    const isText = document.getElementById('post-type-text').checked;
    const btn = document.getElementById('publish-btn');

    if (isText && !caption) { showToast('Écrivez quelque chose !', 'error'); return; }
    if (!isText && !this.selectedFile) { showToast('Choisissez un fichier', 'error'); return; }

    btn.disabled = true;
    btn.textContent = 'Publication...';

    try {
      let url = '';
      let type = isText ? 'text' : this.postType;

      if (!isText && this.selectedFile) {
        const ext = this.selectedFile.name.split('.').pop();
        const path = `posts/${currentUser.uid}/${Date.now()}.${ext}`;
        const ref = storage.ref(path);
        const snap = await ref.put(this.selectedFile);
        url = await snap.ref.getDownloadURL();
      }

      const userData = window.currentUserData || {};
      await db.collection('posts').add({
        authorId: currentUser.uid,
        authorName: currentUser.displayName || userData.username || 'Anonyme',
        authorPhoto: currentUser.photoURL || userData.photoURL || '',
        type,
        url,
        caption,
        likes: [],
        comments: 0,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });

      showToast('Publication réussie ! 🎉', 'success');
      closeUploadModal();
      document.getElementById('post-caption').value = '';
      document.getElementById('file-preview').innerHTML = '';
      this.selectedFile = null;
      FeedManager.load();
    } catch (e) {
      showToast('Erreur : ' + e.message, 'error');
    }

    btn.disabled = false;
    btn.textContent = 'Publier';
  },
};

document.addEventListener('DOMContentLoaded', () => UploadManager.init());
window.UploadManager = UploadManager;
