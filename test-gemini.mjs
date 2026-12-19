
import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
 
const key = (process.env.GEMINI_API_KEY || '').trim();
console.log('1) key loaded:', Boolean(key), '| length:', key.length);
if (!key) {
  console.log('STOP: المفتاح مش متقري. اتأكد إن ملف .env جنب هذا الملف وفيه GEMINI_API_KEY=...');
  process.exit(1);
}
 
const ai = new GoogleGenAI({ apiKey: key });
 
const withTimeout = (p, ms) =>
  Promise.race([
    p,
    new Promise((_, rej) => setTimeout(() => rej(new Error('TIMEOUT after ' + ms / 1000 + ' seconds')), ms)),
  ]);
 
// 2) قايمة الموديلات المتاحة للمفتاح
let flashModels = [];
let t0 = Date.now();
try {
  const names = [];
  const pager = await withTimeout(ai.models.list(), 25000);
  for await (const m of pager) {
    if (m.name) names.push(m.name.replace(/^models\//, ''));
  }
  flashModels = names.filter((n) => n.includes('flash'));
  console.log('2) LIST OK in', Date.now() - t0, 'ms');
  console.log('   flash models:', flashModels.join(', ') || '(none)');
} catch (e) {
  console.log('2) LIST ERROR:', e.message);
}
 
// 3) تجربة توليد رد
const candidates = Array.from(new Set(['gemini-3.8-flash', ...flashModels.slice(0, 3)]));
for (const model of candidates) {
  t0 = Date.now();
  try {
    const r = await withTimeout(
      ai.models.generateContent({ model, contents: 'Say hi in one word' }),
      30000
    );
    console.log('3)', model, 'OK in', Date.now() - t0, 'ms:', (r.text || '').trim());
  } catch (e) {
    console.log('3)', model, 'ERROR:', e.message.slice(0, 300));
  }
}
console.log('DONE');
process.exit(0);
 