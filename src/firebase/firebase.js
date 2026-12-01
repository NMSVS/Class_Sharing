
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCYgIT04CLKe9WjnJCWLZRnUN2M976fdAo",
  authDomain: "classsharing-7d591.firebaseapp.com",
  projectId: "classsharing-7d591",
  storageBucket: "classsharing-7d591.firebasestorage.app",
  messagingSenderId: "56945752426",
  appId: "1:56945752426:web:5e6539e12d4b2ee26e8d13",
  measurementId: "G-99F2VN3EQK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication
export const auth = getAuth(app);

// Initialize Google Provider
export const googleProvider = new GoogleAuthProvider();

// Initialize Firestore Database
export const db = getFirestore(app);

export default app;
