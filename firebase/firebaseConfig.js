import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyA4HQxEIEJpoQVhOrZTZjCECaNaxOTWlww",
  authDomain: "proyecto-f8ddd.firebaseapp.com",
  projectId: "proyecto-f8ddd",
  storageBucket: "proyecto-f8ddd.firebasestorage.app",
  messagingSenderId: "970122746063",
  appId: "1:970122746063:web:cc92c225ac4b3eeda5bfba",
  measurementId: "G-E6PLK70MZB"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };