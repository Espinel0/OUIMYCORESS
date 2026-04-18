// chat.js — Messagerie

const ChatManager = {
  currentConvId: null,
  unsubscribe: null,

  async loadConversations() {
    const list = document.getElementById('conversations-list');
    list.innerHTML = '<div class="loader"></div>';
    const friends = await FriendsManager.getFriends();

    if (friends.length === 0) {
      list.innerHTML = '<p class="empty-state">Ajoutez des amis pour discuter !</p>';
      return;
    }

    list.innerHTML = '';
    friends.forEach(friend => {
      const item = document.createElement('div');
      item.className = 'conv-item';
      item.innerHTML = `
        <img src="${friend.photoURL || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(friend.username || 'U') + '&background=c8ff00&color=0a0a0f'}" class="conv-avatar">
        <div class="conv-info">
          <span class="conv-name">${friend.username}</span>
          <span class="conv-preview">Cliquez pour discuter</span>
        </div>
      `;
      item.onclick = () => this.openConversation(friend.uid, friend.username);
      list.appendChild(item);
    });

    // Zone de recherche d'utilisateurs
    const search = document.getElementById('user-search-input');
    if (search) {
      search.addEventListener('input', async () => {
        const results = await FriendsManager.searchUsers(search.value.trim());
        const res = document.getElementById('search-results');
        res.innerHTML = '';
        results.forEach(u => res.appendChild(FriendsManager.renderUserCard(u, 'add')));
      });
    }
  },

  getConvId(uid1, uid2) {
    return [uid1, uid2].sort().join('_');
  },

  async openConversation(friendUid, friendName) {
    this.currentConvId = this.getConvId(currentUser.uid, friendUid);
    document.getElementById('chat-panel').style.display = 'flex';
    document.getElementById('conv-list-panel').style.display = 'none';
    document.getElementById('chat-partner-name').textContent = friendName;

    const messagesDiv = document.getElementById('messages-container');
    messagesDiv.innerHTML = '<div class="loader"></div>';

    if (this.unsubscribe) this.unsubscribe();

    this.unsubscribe = db.collection('conversations')
      .doc(this.currentConvId)
      .collection('messages')
      .orderBy('createdAt')
      .onSnapshot(snap => {
        messagesDiv.innerHTML = '';
        snap.forEach(doc => {
          const msg = doc.data();
          const div = document.createElement('div');
          div.className = 'message ' + (msg.sender === currentUser.uid ? 'mine' : 'theirs');
          div.innerHTML = `<span class="msg-text">${msg.text}</span><span class="msg-time">${msg.createdAt?.toDate ? this.fmt(msg.createdAt.toDate()) : ''}</span>`;
          messagesDiv.appendChild(div);
        });
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
      });
  },

  backToList() {
    document.getElementById('chat-panel').style.display = 'none';
    document.getElementById('conv-list-panel').style.display = 'flex';
    if (this.unsubscribe) this.unsubscribe();
  },

  async sendMessage() {
    const input = document.getElementById('message-input');
    const text = input.value.trim();
    if (!text || !this.currentConvId) return;
    input.value = '';
    await db.collection('conversations')
      .doc(this.currentConvId)
      .collection('messages')
      .add({
        text,
        sender: currentUser.uid,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });
  },

  handleKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.sendMessage();
    }
  },

  fmt(date) {
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  },
};

window.ChatManager = ChatManager;
