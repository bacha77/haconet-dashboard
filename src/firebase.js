import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getFunctions } from "firebase/functions";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAaHIaxhN7bTlOn1xsMUhoGst8J7volIIw",
  authDomain: "ohio-haconet-phone-system.firebaseapp.com",
  projectId: "ohio-haconet-phone-system",
  storageBucket: "ohio-haconet-phone-system.firebasestorage.app",
  messagingSenderId: "937346443545",
  appId: "1:937346443545:web:08e3290b20ada702617d88",
  measurementId: "G-2L603JSVNQ"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const functions = getFunctions(app);
export const storage = getStorage(app);
export default app;
