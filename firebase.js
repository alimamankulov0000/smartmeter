// Site ↔ Firebase: authentication and database
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signInWithPopup, GoogleAuthProvider, signOut, sendPasswordResetEmail, updateProfile, signInAnonymously
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getDatabase, ref, onValue, query, orderByChild, orderByKey, startAt, limitToLast,
  push, update, set, get, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";
import { firebaseConfig } from "./config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
auth.languageCode = "ru";
const db = getDatabase(app);
isSupported().then((ok) => ok && getAnalytics(app)).catch(() => {});   // site visit analytics

export const TS = () => serverTimestamp();

export const fb = {
  onAuth: (cb) => onAuthStateChanged(auth, cb),
  login: (e, p) => signInWithEmailAndPassword(auth, e, p),
  register: async (e, p, name) => {
    const c = await createUserWithEmailAndPassword(auth, e, p);
    await updateProfile(c.user, { displayName: name });
    return c;
  },
  google: () => signInWithPopup(auth, new GoogleAuthProvider()),
  anon: () => signInAnonymously(auth),
  logout: () => signOut(auth),
  reset: (e) => sendPasswordResetEmail(auth, e),
  watch: (path, cb, o) => {
    let r = ref(db, path);
    if (o) {
      const c = [];
      if (o.orderBy === "key") c.push(orderByKey()); else if (o.orderBy) c.push(orderByChild(o.orderBy));
      if (o.startAt != null) c.push(startAt(o.startAt));
      if (o.last) c.push(limitToLast(o.last));
      r = query(r, ...c);
    }
    return onValue(r, (s) => cb(s.val()), (err) => { console.warn(path, err.message); cb(null, err); });
  },
  get: async (path) => (await get(ref(db, path))).val(),
  set: (path, v) => set(ref(db, path), v),
  update: (u) => update(ref(db), u),
  newKey: (path) => push(ref(db, path)).key,
  push: (path, v) => push(ref(db, path), v)
};
