// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: "learnify-ai-13a7a.firebaseapp.com",
  projectId: "learnify-ai-13a7a",
  storageBucket: "learnify-ai-13a7a.firebasestorage.app",
  messagingSenderId: "533439244330",
  appId: "1:533439244330:web:24ec5fc201b03642833b53"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);