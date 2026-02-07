// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC4hXd5TtdHrQQrsfRtjqEnq7c2paerO_A",
  authDomain: "oilau-ec6cc.firebaseapp.com",
  projectId: "oilau-ec6cc",
  storageBucket: "oilau-ec6cc.appspot.com",
  messagingSenderId: "130507179402",
  appId: "1:130507179402:web:d9c580bb758bcde55d7473",
  measurementId: "G-3D55N1FBLL"
};

// Инициализация Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

