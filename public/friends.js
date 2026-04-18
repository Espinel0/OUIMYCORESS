// friends.js — Gestion des amis

const FriendsManager = {
  async searchUsers(query) {
    if (!query || query.length < 2) return [];
    const snap = await db.collection('users')
      .where('username', '>=', query)
      .where('username', '<=', query + '\uf8ff')
      .limit(10)
      .get();
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter(u => u.uid !== currentUser?.uid);
  },

  async sendFriendRequest(targetUid) {
    await db.collection('users').doc(targetUid).update({
      friendRequests: firebase.firestore.FieldValue.arrayUnion(currentUser.uid),
    });
    await db.collection('notifications').add({
      to: targetUid,
      from: currentUser.uid,
      fromName: currentUser.displayName,
      type: 'friend_request',
      read: false,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    showToast('Demande envoyée !', 'success');
  },

  async acceptFriendRequest(fromUid) {
    const myRef = db.collection('users').doc(currentUser.uid);
    const theirRef = db.collection('users').doc(fromUid);
    await myRef.update({
      friends: firebase.firestore.FieldValue.arrayUnion(fromUid),
      friendRequests: firebase.firestore.FieldValue.arrayRemove(fromUid),
    });
    await theirRef.update({
      friends: firebase.firestore.FieldValue.arrayUnion(currentUser.uid),
    });
    showToast('Ami ajouté !', 'success');
  },

  async getFriends() {
    const me = await db.collection('users').doc(currentUser.uid).get();
    const data = me.data();
    const friends = data.friends || [];
    if (friends.length === 0) return [];
    const snaps = await Promise.all(friends.map(uid => db.collection('users').doc(uid).get()));
    return snaps.map(s => ({ id: s.id, ...s.data() }));
  },

  renderUserCard(user, actionType = 'add') {
    const card = document.createElement('div');
    card.className = 'user-card';
    const actions = {
      add: `<button onclick="FriendsManager.sendFriendRequest('${user.uid}')" class="btn-accent">Ajouter</button>`,
      chat: `<button onclick="ChatManager.openConversation('${user.uid}', '${user.username}')" class="btn-accent">Message</button>`,
    };
    card.innerHTML = `
      <img src="${user.photoURL || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.username || 'U') + '&background=c8ff00&color=0a0a0f'}" class="user-avatar">
      <div class="user-info">
        <span class="user-name">${user.username || 'Utilisateur'}</span>
        <span class="user-email">${user.email || ''}</span>
      </div>
      ${actions[actionType] || ''}
    `;
    return card;
  },
};

window.FriendsManager = FriendsManager;
