// js/firebase-config.js
// Your Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDg7lRyuGkfM_9fPCnLEc3ekR0_ttEDU7w",
    authDomain: "memogramhk.firebaseapp.com",
    projectId: "memogramhk",
    storageBucket: "memogramhk.firebasestorage.app",
    messagingSenderId: "889747415491",
    appId: "1:889747415491:web:11a5fd7cf3fac669dd1d76",
    measurementId: "G-LSSF3FMEHR"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Get Firebase services
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

// Make them globally available
window.auth = auth;
window.db = db;
window.storage = storage;

console.log('✅ Firebase initialized successfully!');