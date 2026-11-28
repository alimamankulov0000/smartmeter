// Firebase project settings (Project settings → Your apps → smartmeter-web)
export const firebaseConfig = {
  apiKey: "AIzaSyCxxRzc8zBi6s3sCfYL3knLLtvCvmBoG-I",
  authDomain: "smartmeter-bf130.firebaseapp.com",
  databaseURL: "https://smartmeter-bf130-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "smartmeter-bf130",
  storageBucket: "smartmeter-bf130.firebasestorage.app",
  messagingSenderId: "89789023414",
  appId: "1:89789023414:web:88cdd0e3f1f3a2429fd217",
  measurementId: "G-TDW6JNYS56"
};

// AI assistant (Firebase AI Logic → Gemini Developer API)
// recaptchaKey — Fraud Defense (reCAPTCHA Enterprise) key ID for App Check
export const aiConfig = {
  recaptchaKey: "6LeA3zYuAAAAANYOngsG56wGVl0KgTjPAfYpYUw9",   // Fraud Defense (reCAPTCHA Enterprise) key ID
  enterprise: true,
  models: ["gemini-3.5-flash-lite", "gemini-2.5-flash-lite", "gemini-2.5-flash"]
};
