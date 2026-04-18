// notifications.js — Notifications

const NotificationsManager = {
  init() {
    if (!currentUser) return;
    db.collection('notifications')
      .where('to', '==', currentUser.uid)
      .where('read', '==', false)
      .onSnapshot(snap => {
        const badge = document.getElementById('notif-badge');
        if (badge) badge.textContent = snap.size || '';
        badge.style.display = snap.size > 0 ? 'flex' : 'none';
      });
  },

  async render() {
    const container = document.getElementById('notifications-list');
    container.innerHTML = '<div class="loader"></div>';
    const snap = await db.collection('notifications')
      .where('to', '==', currentUser.uid)
      .orderBy('createdAt', 'desc')
      .limit(30)
      .get();

    container.innerHTML = '';
    if (snap.empty) {
      container.innerHTML = '<p class="empty-state">Aucune notification</p>';
      return;
    }

    snap.forEach(doc => {
      const n = { id: doc.id, ...doc.data() };
      const el = document.createElement('div');
      el.className = 'notif-item' + (n.read ? '' : ' unread');
      const icons = { friend_request: '👋', like: '❤️', comment: '💬', message: '💌' };
      el.innerHTML = `
        <span class="notif-icon">${icons[n.type] || '🔔'}</span>
        <div class="notif-body">
          <span class="notif-text">${this.getText(n)}</span>
          <span class="notif-time">${n.createdAt?.toDate ? this.timeAgo(n.createdAt.toDate()) : ''}</span>
        </div>
        ${n.type === 'friend_request' ? `<button class="btn-sm btn-accent" onclick="NotificationsManager.acceptRequest('${n.id}','${n.from}')">Accepter</button>` : ''}
      `;
      el.onclick = () => this.markRead(doc.id);
      container.appendChild(el);
    });
  },

  getText(n) {
    if (n.type === 'friend_request') return `<b>${n.fromName}</b> vous a envoyé une demande d'ami`;
    if (n.type === 'like') return `<b>${n.fromName}</b> a aimé votre publication`;
    if (n.type === 'comment') return `<b>${n.fromName}</b> a commenté votre publication`;
    return 'Nouvelle notification';
  },

  async acceptRequest(notifId, fromUid) {
    await FriendsManager.acceptFriendRequest(fromUid);
    await this.markRead(notifId);
    this.render();
  },

  async markRead(id) {
    await db.collection('notifications').doc(id).update({ read: true });
  },

  timeAgo(date) {
    const s = Math.floor((Date.now() - date) / 1000);
    if (s < 60) return 'À l\'instant';
    if (s < 3600) return Math.floor(s / 60) + ' min';
    if (s < 86400) return Math.floor(s / 3600) + 'h';
    return Math.floor(s / 86400) + 'j';
  },
};

window.NotificationsManager = NotificationsManager;
