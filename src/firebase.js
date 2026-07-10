import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Tvoje konfigurace z webu Firebase
const firebaseConfig = {
  apiKey: "AIzaSyATYwu6nw6PCTQPrWLYIzkJpr0FDrCQ5-0",
  authDomain: "barber-shop-pbgv.firebaseapp.com",
  projectId: "barber-shop-pbgv",
  storageBucket: "barber-shop-pbgv.firebasestorage.app",
  messagingSenderId: "510387393448",
  appId: "1:510387393448:web:00eefab87d311e2ebc839d"
};

// Inicializace Firebase
const app = initializeApp(firebaseConfig);

// Inicializace a export databáze pro použití v App.jsx
export const db = getFirestore(app);