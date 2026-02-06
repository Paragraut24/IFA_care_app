// firebase-config.example.js - Template for Firebase Configuration

// 🔥 INSTRUCTIONS:
// 1. Rename this file to "firebase-config.js"
// 2. Replace the values below with your actual Firebase project credentials
// 3. Get your config from: Firebase Console → Project Settings → Your Apps → Config

const firebaseConfig = {
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
if (typeof firebase !== 'undefined') {
  firebase.initializeApp(firebaseConfig);
  window.db = firebase.firestore();
  console.log('✅ Firebase initialized successfully!');
  console.log('Project:', firebaseConfig.projectId);
} else {
  console.error('❌ Firebase library not loaded!');
}
