'use client';
import { useState } from 'react';

const COMMON = ['password', '123456', '12345678', 'qwerty', 'abc123', 'letmein', 'admin', 'iloveyou', 'welcome', 'kodikos', 'κωδικος', 'κωδικός'];

function rate(pw: string): { score: number; label: string; tips: string[] } {
  const tips: string[] = [];
  if (!pw) return { score: 0, label: '', tips };
  const lower = pw.toLowerCase();
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (pw.length >= 16) score++;
  const kinds = [/[a-zα-ω]/.test(lower), /[A-ZΑ-Ω]/.test(pw), /\d/.test(pw), /[^A-Za-zΑ-Ωα-ω0-9]/.test(pw)].filter(Boolean).length;
  if (kinds >= 3) score++;
  if (COMMON.some((c) => lower.includes(c))) { score = Math.min(score, 1); tips.push('Περιέχει πολύ συνηθισμένη λέξη ή ακολουθία.'); }
  if (/(.)\1{2,}/.test(pw)) { score = Math.max(0, score - 1); tips.push('Αποφυγή επαναλαμβανόμενων χαρακτήρων.'); }
  if (pw.length < 12) tips.push('Κάνε τον κωδικό μεγαλύτερο (τουλάχιστον 12 χαρακτήρες).');
  if (kinds < 3 && pw.length < 16) tips.push('Βάλε συνδυασμό γραμμάτων, αριθμών και συμβόλων ή χρησιμοποίησε μεγάλη φράση.');
  const label = ['Πολύ αδύναμος', 'Αδύναμος', 'Μέτριος', 'Καλός', 'Ισχυρός'][Math.min(score, 4)];
  return { score: Math.min(score, 4), label, tips };
}

export default function PasswordCheck() {
  const [pw, setPw] = useState('');
  const r = rate(pw);
  return (
    <div>
      <label htmlFor="pwcheck">Κωδικός για δοκιμή</label>
      <input id="pwcheck" type="text" autoComplete="off" spellCheck={false} value={pw} onChange={(e) => setPw(e.target.value)} />
      {pw && (
        <>
          <p><b>{r.label}</b> ({r.score}/4)</p>
          {r.tips.length > 0 && <ul className="plain-list">{r.tips.map((t) => <li key={t}>{t}</li>)}</ul>}
        </>
      )}
    </div>
  );
}
