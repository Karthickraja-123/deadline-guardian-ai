import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDIFzYkugyUW1e4LIHR-Gf2oxF3E4ZIIfU",
  authDomain: "deadline-guardian-ai-b544b.firebaseapp.com",
  projectId: "deadline-guardian-ai-b544b",
  storageBucket: "deadline-guardian-ai-b544b.firebasestorage.app",
  messagingSenderId: "617754419971",
  appId: "1:617754419971:web:9a1170c38817516630bf36",
  measurementId: "G-5Q62CD97M0"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;