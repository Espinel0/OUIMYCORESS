// feed.js — Publications (photos, vidéos, musiques, écrits)

const FeedManager = {
  async load() {
    const container = document.getElementById('feed-posts');
    container.innerHTML = '<div class="loader"></div>';
    try {
      const snap = await db.collection('posts')
        .orderBy('createdAt', 'desc')
        .limit(30)
        .get();
      container.innerHTML = '';
      if (snap.empty) {
        container.innerHTML = '<p class="empty-state">Aucune publication. Soyez le premier !</p>';
        return;
      }
      snap.forEach(doc => {
        container.appendChild(this.renderPost({ id: doc.id, ...doc.data() }));
      });
    } catch (e) {
      container.innerHTML = '<p class="empty-state">Erreur de chargement.</p>';
    }
  },

  renderPost(post) {
    const el = document.createElement('div');
    el.className = 'post-card';
    const time = post.createdAt?.toDate ? this.timeAgo(post.createdAt.toDate()) : '';
    let mediaHTML = '';
    if (post.type === 'photo') mediaHTML = `<img src="${post.url}" class="post-media" alt="photo" onclick="openMedia('${post.url}','photo')">`;
    else if (post.type === 'video') mediaHTML = `<video src="${post.url}" class="post-media" controls></video>`;
    else if (post.type === 'music') mediaHTML = `<div class="post-audio"><span class="audio-icon">🎵</span><audio src="${post.url}" controls></audio></div>`;
    else if (post.type === 'text') mediaHTML = `<div class="post-text-content">${post.caption}</div>`;

    el.innerHTML = `
      <div class="post-header">
        <img src="${post.authorPhoto || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(post.authorName || 'U') + '&background=c8ff00&color=0a0a0f'}" class="post-avatar">
        <div class="post-meta">
          <span class="post-author">${post.authorName || 'Anonyme'}</span>
          <span class="post-time">${time}</span>
        </div>
      </div>
      ${mediaHTML}
      ${post.type !== 'text' && post.caption ? `<p class="post-caption">${post.caption}</p>` : ''}
      <div class="post-actions">
        <button class="like-btn" onclick="FeedManager.toggleLike('${post.id}', this)">
          <span class="like-icon">${(post.likes || []).includes(currentUser?.uid) ? '❤️' : '🤍'}</span>
          <span class="like-count">${(post.likes || []).length}</span>
        </button>
        <button class="comment-btn" onclick="FeedManager.toggleComments('${post.id}', this)">💬 ${(post.comments || 0)}</button>
      </div>
    `;
    return el;
  },

  async toggleLike(postId, btn) {
    if (!currentUser) return;
    const ref = db.collection('posts').doc(postId);
    const snap = await ref.get();
    const likes = snap.data().likes || [];
    const uid = currentUser.uid;
    if (likes.includes(uid)) {
      await ref.update({ likes: firebase.firestore.FieldValue.arrayRemove(uid) });
      btn.querySelector('.like-icon').textContent = '🤍';
      btn.querySelector('.like-count').textContent = likes.length - 1;
    } else {
      await ref.update({ likes: firebase.firestore.FieldValue.arrayUnion(uid) });
      btn.querySelector('.like-icon').textContent = '❤️';
      btn.querySelector('.like-count').textContent = likes.length + 1;
    }
  },

  toggleComments(postId, btn) {
    showToast('Commentaires — bientôt disponible !', 'info');
  },

  timeAgo(date) {
    const s = Math.floor((Date.now() - date) / 1000);
    if (s < 60) return 'À l\'instant';
    if (s < 3600) return Math.floor(s / 60) + ' min';
    if (s < 86400) return Math.floor(s / 3600) + 'h';
    return Math.floor(s / 86400) + 'j';
  },
};

// Upload modal
function openUploadModal() {
  document.getElementById('upload-modal').style.display = 'flex';
}
function closeUploadModal() {
  document.getElementById('upload-modal').style.display = 'none';
}
function openMedia(url, type) {
  const modal = document.getElementById('media-modal');
  const content = document.getElementById('media-modal-content');
  content.innerHTML = type === 'photo' ? `<img src="${url}" style="max-width:90vw;max-height:90vh;border-radius:12px;">` : '';
  modal.style.display = 'flex';
}

window.FeedManager = FeedManager;
window.openUploadModal = openUploadModal;
window.closeUploadModal = closeUploadModal;
window.openMedia = openMedia;
