// Instant, offline scam-signal checker. Rules match request phrasing, not bare keywords.
const RULES = [
  { pts: 3, label: 'Threat of arrest or a legal case', why: 'Police and courts never arrest people over phone or video calls.',
    re: /digital arrest|arrest warrant|warrant (against|in) your name|case (is |has been )?(registered|filed)|money laundering|parcel (was |has been )?(seized|held)|drugs? (found|in (the|your) (parcel|package))/i },
  { pts: 3, label: 'Asks you to move money', why: 'No real agency asks you to send money to a "safe" or "verification" account.',
    re: /safe account|verification (amount|deposit)|transfer (the |your )?(money|amount|funds)|send (the )?money|refundable deposit|bail amount|gift cards?|crypto/i },
  { pts: 3, label: 'Asks for codes or remote access', why: 'Never share OTPs or PINs, or install screen-sharing apps, because a caller asks.',
    re: /(share|tell|give|read( out)?|send) (me |us )?(the |your )?(otp|pin|cvv|password)|(aadhaar|pan) number|anydesk|teamviewer|share your screen/i },
  { pts: 2, label: 'Tells you to keep it secret or stay on the line', why: 'Scammers isolate you so nobody can warn you.',
    re: /(don'?t|do not) (tell|inform|contact) (anyone|anybody|your family)|stay on (the |this )?(call|line|video)|(don'?t|do not) (disconnect|hang up|cut)|keep (the |your )?video (on|running)/i },
  { pts: 1, label: 'Claims to be police, CBI, customs or a bank', why: 'Anyone can claim a title. Hang up and call the official number yourself.',
    re: /\b(cbi|police|customs|narcotics|rbi|trai|cyber ?crime|inspector|officer|court|bank)\b/i },
  { pts: 1, label: 'Pushes you to act right now', why: 'Pressure is how scammers stop you from thinking.',
    re: /within \d+ (minutes|hours)|immediately|right now|last warning|account (will be )?(blocked|frozen|suspended)/i },
];

export const ORDER = ['green', 'amber', 'red'];
export const worse = (a, b) => ORDER[Math.max(ORDER.indexOf(a), ORDER.indexOf(b))];
export const maskDigits = (t) => t.replace(/\d{4,}/g, '####');
export const DEFAULT_STEPS = {
  red: ['Hang up now.', "Don't send money or share codes.", 'Call someone you trust.'],
  amber: ["Don't share codes or money.", 'Hang up and call the official number yourself.', 'Ask a family member.'],
  green: ['If unsure, hang up.', 'Call the official number yourself.'],
};

export function checkRules(text) {
  // Drop warnings such as "never share your OTP" so they do not count as requests.
  const t = text.replace(/\b(?:never|do not|don'?t)\s+(?:share|give|read|send|tell)\b[^.!?\n]*?\b(?:otp|pin|cvv|password)\b[^.!?\n]*/gi, '');
  const hits = RULES.filter((r) => r.re.test(t));
  const score = hits.reduce((s, r) => s + r.pts, 0);
  const verdict = score >= 4 ? 'red' : score >= 2 ? 'amber' : 'green';
  const flags = hits.sort((a, b) => b.pts - a.pts).slice(0, 3).map(({ label, why }) => ({ label, why }));
  return { verdict, score, flags };
}
