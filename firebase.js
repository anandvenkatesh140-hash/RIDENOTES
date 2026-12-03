
import { initializeApp }
from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getDatabase
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

import {
    getAuth,
    signInAnonymously
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";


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


/* INITIALIZE FIREBASE */

const app = initializeApp(firebaseConfig);


/* REALTIME DATABASE */

const db = getDatabase(app);


/* AUTH */

const auth = getAuth(app);


/* ANONYMOUS LOGIN */

export const loginPromise = signInAnonymously(auth);


/* EXPORT */

export { db, auth };
