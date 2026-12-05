
import { initializeApp } from
"https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getAuth
} from
"https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
    getDatabase
} from
"https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD8S0Ivk8WCJnGj3iYPgQHTPitQeEoBCeQ",
  authDomain: "auto-management-d93ec.firebaseapp.com",
  databaseURL: "https://auto-management-d93ec-default-rtdb.firebaseio.com",
  projectId: "auto-management-d93ec",
  storageBucket: "auto-management-d93ec.firebasestorage.app",
  messagingSenderId: "397357176037",
  appId: "1:397357176037:web:d63be2c255720a5150b00c",
  measurementId: "G-F7QX7BCT95"
};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getDatabase(app);

