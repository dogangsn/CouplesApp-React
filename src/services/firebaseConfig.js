import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAgmRwNZcT2hZxSP9Cdgpq33Id_ZxIlrp0",
  authDomain: "couplesapp-41fdb.firebaseapp.com",
  projectId: "couplesapp-41fdb",
  storageBucket: "couplesapp-41fdb.firebasestorage.app",
  messagingSenderId: "759954216085",
  appId: "1:759954216085:web:71d865526c969f8fbdb79c",
  measurementId: "G-P0RVWQG7VG"
};

const app = initializeApp(firebaseConfig);

// Standart getAuth kullanıyoruz (Web ve Mobil için en uyumlu ve sorunsuz yöntem)
export const auth = getAuth(app);
export const db = getFirestore(app);
