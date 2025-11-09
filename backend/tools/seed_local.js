
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const faqPath = path.join(__dirname, '..', '..', 'dataset', 'faqs.json');
const data = JSON.parse(fs.readFileSync(faqPath,'utf8'));
console.log(`Loaded ${data.length} FAQs. Nothing to seed for local mode.`);
