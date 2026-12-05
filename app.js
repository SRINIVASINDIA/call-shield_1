import { checkRules, maskDigits, worse, DEFAULT_STEPS } from './rules.js';
import { SAMPLES } from './samples.js';

const $ = (id) => document.getElementById(id);
const VIEW = {
  red: { icon: '✋', word: 'STOP', sub: 'This looks like a scam.' },
  amber: { icon: '⚠️', word: 'BE CAREFUL', sub: 'This call has warning signs.' },
  green: { icon: '✔', word: 'NO CLEAR SCAM SIGNS', sub: 'If unsure, hang up and call the official number yourself.' },
};
const ALERT = 'I may be getting a scam call and I am scared. Please call me right now. I will not send any money or share any codes.';
let spoken = '';

$('wa').href = 'https://wa.me/?text=' + encodeURIComponent(ALERT);

function speak(msg) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(msg);
  u.lang = 'en-IN';
  speechSynthesis.speak(u);
}

// Built with textContent only: AI text is untrusted and never inserted as HTML.
function item(label, why) {
  const li = document.createElement('li');
  const b = document.createElement('strong');
  b.textContent = label;
  li.append(b);
  if (why) li.append(document.createElement('br'), why);
  return li;
}

function render(verdict, flags, steps, note = '') {
  const v = VIEW[verdict];
  $('out').hidden = false;
  $('out').className = verdict;
  $('icon').textContent = v.icon;
  $('vword').textContent = v.word;
  $('vsub').textContent = v.sub;
  $('flags').replaceChildren(...(flags.length ? flags : [{ label: 'No clear warning signs found' }]).map((f) => item(f.label, f.why)));
  $('steps').replaceChildren(...steps.map((s) => item(s)));
  $('note').textContent = note;
  spoken = `${v.word}. ${v.sub} ${steps.join(' ')}`;
}

async function check() {
  const text = $('txt').value.trim();
  if (!text) return $('txt').focus();
  const rules = checkRules(text);
  render(rules.verdict, rules.flags, DEFAULT_STEPS[rules.verdict], 'Instant check done. Looking closer with AI…');
  window.speechSynthesis?.cancel();
  try {
    const r = await fetch('/api/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: maskDigits(text) }) });
    if (!r.ok) throw new Error(String(r.status));
    const ai = await r.json();
    const verdict = worse(rules.verdict, ai.verdict);
    const flags = ai.red_flags?.length ? ai.red_flags : rules.flags;
    const steps = verdict === 'red' ? DEFAULT_STEPS.red : ai.steps?.length ? ai.steps : DEFAULT_STEPS[verdict];
    render(verdict, flags, steps);
  } catch {
    render(rules.verdict, rules.flags, DEFAULT_STEPS[rules.verdict], 'AI check unavailable. This is the instant check only.');
  }
  speak(spoken);
}

$('check').onclick = check;
$('again').onclick = () => speak(spoken);
$('reset').onclick = () => { $('txt').value = ''; $('out').hidden = true; window.speechSynthesis?.cancel(); $('txt').focus(); };
document.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => { $('txt').value = SAMPLES[b.dataset.s]; check(); }));

// Microphone: browsers cannot hear a phone call directly, so use speaker mode.
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec, listening = false, base = '';
if (!SR) $('mic').hidden = true;
$('mic').onclick = () => {
  if (listening) {
    listening = false; rec.stop();
    $('mic').textContent = 'Speak instead'; $('hint').hidden = true;
    return check();
  }
  rec = new SR();
  rec.lang = 'en-IN'; rec.continuous = true; rec.interimResults = true;
  base = $('txt').value ? $('txt').value + ' ' : '';
  rec.onresult = (e) => {
    $('txt').value = base + [...e.results].map((r) => r[0].transcript).join(' ');
    const q = checkRules($('txt').value);
    if (q.verdict !== 'green') render(q.verdict, q.flags, DEFAULT_STEPS[q.verdict], 'Live check. Tap Stop and check for the full check.');
  };
  rec.onend = () => { if (listening) { base = $('txt').value + ' '; rec.start(); } };
  rec.onerror = (e) => {
    if (e.error === 'not-allowed') { listening = false; $('mic').textContent = 'Speak instead'; $('hint').textContent = 'The microphone is blocked. Type or paste instead.'; }
  };
  listening = true; rec.start();
  $('mic').textContent = 'Stop and check'; $('hint').hidden = false;
};
