import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCtQnYzE5Xmj7vEjzsZbpWNY4Ox72glUJQ",
  authDomain: "product-inventory-b2601.firebaseapp.com",
  projectId: "product-inventory-b2601",
  messagingSenderId: "114130418737",
  appId: "1:114130418737:web:a399723404d8bd963ee910",
  measurementId: "G-ZMXFQZG939"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
