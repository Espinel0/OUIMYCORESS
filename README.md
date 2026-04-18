# OuiMyCoress 🌐

Application de réseau social moderne — hébergeable sur **Vercel**.

## Fonctionnalités

- **Authentification** : inscription/connexion par email + mot de passe 6 chiffres
- **Récupération de compte** : code secret envoyé par email
- **Publications** : photos, vidéos, musiques, écrits
- **Messagerie** : discussions entre amis
- **Notifications** : demandes d'amis, likes, messages
- **Profil** : modification du nom, photo de profil, historique des photos

## Déploiement sur Vercel

### 1. Créer un projet Firebase

1. Aller sur [firebase.google.com](https://firebase.google.com)
2. Créer un projet
3. Activer : **Authentication** (Email/Password), **Firestore**, **Storage**, **Realtime Database**
4. Copier la configuration Firebase

### 2. Configurer Firebase dans le code

Modifier `public/firebase.js` avec votre configuration :

```javascript
const firebaseConfig = {
  apiKey: "VOTRE_API_KEY",
  authDomain: "votre-projet.firebaseapp.com",
  projectId: "votre-projet-id",
  storageBucket: "votre-projet.appspot.com",
  messagingSenderId: "VOTRE_SENDER_ID",
  appId: "VOTRE_APP_ID",
  databaseURL: "https://votre-projet-default-rtdb.firebaseio.com"
};
```

### 3. Variables d'environnement sur Vercel

Dans le dashboard Vercel > Settings > Environment Variables :

```
EMAIL_USER=votre_email@gmail.com
EMAIL_PASS=votre_mot_de_passe_application_gmail
```

> **Note** : Pour Gmail, activez l'authentification à 2 facteurs et créez un **App Password**.

### 4. Déployer

```bash
npm install -g vercel
vercel
```

## Structure du projet

```
OUIMYCORESS/
├── public/          # Front-end (HTML, CSS, JS)
│   ├── index.html
│   ├── style.css
│   ├── firebase.js  # ← Config Firebase à modifier
│   ├── auth.js
│   ├── app.js
│   ├── feed.js
│   ├── upload.js
│   ├── chat.js
│   ├── friends.js
│   ├── notifications.js
│   └── profile.js
├── api/
│   └── index.js     # Serveur Express (envoi d'emails)
├── package.json
├── vercel.json
└── .env.example
```

## Règles Firestore (à configurer)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
    match /posts/{postId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
    }
    match /conversations/{convId}/messages/{msgId} {
      allow read, write: if request.auth != null && convId.matches('.*' + request.auth.uid + '.*');
    }
    match /notifications/{notifId} {
      allow read, write: if request.auth != null;
    }
  }
}
```
