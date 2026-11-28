// SmartMeter: AI assistant on Gemini via Firebase AI Logic.
// A separate Firebase app (v12) so the main site stays untouched.
import { firebaseConfig, aiConfig } from "./config.js";
const V = "12.5.0", G = (m) => `https://www.gstatic.com/firebasejs/${V}/${m}.js`;
let modelP = null;

async function getModel(system) {
  const [{ initializeApp }, ai, ac] = await Promise.all([import(G("firebase-app")), import(G("firebase-ai")), import(G("firebase-app-check"))]);
  const app = initializeApp(firebaseConfig, "smartmeter-ai");
  if (aiConfig.recaptchaKey) ac.initializeAppCheck(app, { provider: aiConfig.enterprise ? new ac.ReCaptchaEnterpriseProvider(aiConfig.recaptchaKey) : new ac.ReCaptchaV3Provider(aiConfig.recaptchaKey), isTokenAutoRefreshEnabled: true });
  const svc = ai.getAI(app, { backend: new ai.GoogleAIBackend() });
  let lastErr;
  for (const name of aiConfig.models) {
    try {
      const m = ai.getGenerativeModel(svc, { model: name, systemInstruction: system, generationConfig: { temperature: 0.4, maxOutputTokens: 700 } });
      await m.countTokens("ping");           // check that the model is available
      return m;
    } catch (e) { lastErr = e; if (!/not.?found|404|unsupported/i.test(String(e))) break; }
  }
  throw lastErr;
}

export async function askAI(system, history, question, onChunk) {
  if (!modelP) modelP = getModel(system).catch((e) => { modelP = null; throw e; });
  const m = await modelP;
  const chat = m.startChat({ history: history.map((h) => ({ role: h.role, parts: [{ text: h.text }] })) });
  const res = await chat.sendMessageStream(question);
  let full = "";
  for await (const c of res.stream) { full += c.text(); onChunk(full); }
  return full;
}

export function aiErrorText(e) {
  const s = String(e?.message || e);
  if (/app.?check|attestation|recaptcha/i.test(s)) return "The assistant is not set up yet: App Check (reCAPTCHA) must be connected in Firebase.";
  if (/api.*not.*enabled|has not been used|SERVICE_DISABLED|ai-logic|firebasevertexai/i.test(s)) return "AI Logic (Gemini Developer API) is not enabled in Firebase.";
  if (/quota|429|RESOURCE_EXHAUSTED/i.test(s)) return "Free request limit reached, try again in a minute.";
  if (/Failed to fetch|NetworkError|import/i.test(s)) return "Can't reach the AI service. Check your internet connection.";
  return "Couldn't get an answer: " + s.slice(0, 160);
}
