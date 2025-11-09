import express from 'express';
import bodyParser from 'body-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(bodyParser.json()); // Yup, still using body-parser even though express.json() exists — old habits.

app.use((req, res, next) => {
res.header('Access-Control-Allow-Origin', '*');
res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
if (req.method === 'OPTIONS') {
return res.sendStatus(200);
}
next();
});


const dbPath = path.join(__dirname, '..', 'dataset', 'faqs.json');
let db = [];
try {
if (!fs.existsSync(dbPath)) {
console.warn('Warning: faqs.json not found at', dbPath);
} else {
const data = fs.readFileSync(dbPath, 'utf8');
db = JSON.parse(data);
}
} catch (err) {
console.error('Failed to load faqs.json — starting with empty FAQS', err);
faqsData = [];
}

function tok(text) {
if (!text || typeof text !== 'string') return [];
const lower = text.toLowerCase();
const clean = lower.replace(/[^a-z0-9\s]/g, ' ');
const words = clean.split(/\s+/).filter(Boolean);
return words;
}

function match(query) {
const qWords = tok(query);
function overlap(a, b) {
let cnt = 0;
for (let i = 0; i < a.length; i++) {
if (b.indexOf(a[i]) !== -1) cnt++;
}
return cnt;
}

let top = { score: 0, item: null };

for (let i = 0; i < db.length; i++) {
const faq = db[i];
const vars = [faq.q];
if (faq.alt && Array.isArray(faq.alt)) {
for (let p = 0; p < faq.alt.length; p++) {
vars.push(faq.alt[p]);
}
}

let maxScore = 0;
for (let v = 0; v < vars.length; v++) {
  const vWords = tok(vars[v]);
  const matches = overlap(qWords, vWords);

  const denom = Math.max(3, vWords.length);
  const variantScore = matches / denom;

  if (variantScore > maxScore) maxScore = variantScore;
}

if (maxScore > top.score) {
  top = { score: maxScore, item: faq };
}

}

return top;
}

app.post('/chat', async (req, res) => {
const body = req.body || {};
const msg = body.message;

if (!msg) {
return res.status(400).json({ error: 'Please provide a message in the request body' });
}

const best = match(msg);

const threshold = (best.item && (best.item.conf ?? 0.45)) || 0.45;

const roundedConfidence = Math.round(best.score * 100) / 100;

if (best.score >= threshold) {
return res.json({
reply: best.item.ans,
intent: best.item.intent,
confidence: roundedConfidence
});
}

return res.json({
reply: "Sorry, I couldn't match your query. Maybe try: admissions, fees, exam form, transcripts, hostel, or contact admin?",
intent: 'fallback',
confidence: roundedConfidence
});
});

app.post('/webhook/cx', async (req, res) => {
try {
const body = req.body || {};

const tag = body?.fulfillmentInfo?.tag;

let sel = null;
if (tag) {
  for (let i = 0; i < db.length; i++) {
    if (db[i].intent === tag) {
      sel = db[i];
      break;
    }
  }
} else {
  const txt = body?.text || (body?.sessionInfo?.parameters?.last_user_query || '');
  const best = match(txt);
  sel = best.item;
}

const ans = sel ? sel.ans : "Sorry, I couldn't find that answer.";

const resp = {
  fulfillment_response: {
    messages: [
      { text: { text: [ans] } }
    ]
  }
};

return res.json(resp);
  } catch (e) {
    console.error('Webhook error:', e);
    res.json({
      fulfillment_response: {
        messages: [
          { text: { text: ["Server error. Please try again later."] } }
        ]
      }
    });
  }
});

app.get('/healthz', (req, res) => res.send('ok'));

const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`Backend listening on port ${port}`));