'use client';
import { useState } from 'react';
import { useLang } from './LangProvider';
import { SITE_URL } from '@/lib/i18n';
import { CYBER_CATEGORY } from '@/lib/nomoi';
import type { Alert } from '@/lib/db';

/** Extra blocks on the full alert page: what to check, severity legend, print, copy-ready post text, report an error. */
export default function AlertExtras({ alert: a }: { alert: Alert }) {
  const { lang } = useLang();
  const en = lang === 'en';
  const [copied, setCopied] = useState(false);
  const cyber = a.category_el === CYBER_CATEGORY;
  const outage = cyber && a.subcategory_el === 'Διακοπές υπηρεσιών';
  const url = `${SITE_URL}/alert/${a.id}`;
  const title = (en ? a.title_en : a.title_el) || a.title_el;
  const abstract = (en ? a.abstract_en : a.abstract_el) || a.abstract_el;
  const recorded = new Date(a.created_at.includes('T') ? a.created_at : a.created_at.replace(' ', 'T') + 'Z')
    .toLocaleDateString(en ? 'en-GB' : 'el-GR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Athens' });

  const [lot, setLot] = useState('');
  const norm = (v: string) => v.toUpperCase().replace(/[^\p{L}\d]/gu, '');
  const typed = norm(lot);
  const haystack = [a.title_el, a.title_en, a.abstract_el, a.abstract_en, a.product_ref, a.brand_name].join(' ');
  const tokens = haystack.split(/[\s,;:()«»"]+/).map(norm).filter(Boolean);
  const lotHit = typed.length >= 3 && tokens.some((t) => t === typed || (typed.length >= 5 && t.includes(typed)));

  const copyPost = async () => {
    const text = `⚠️ ${title}\n\n${abstract}\n\n${en ? 'Source' : 'Πηγή'}: ${a.source_agency}\n${url}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <section className="extras" aria-label={en ? 'More information' : 'Περισσότερες πληροφορίες'}>
      {outage && (
        <div className="extra-box">
          <h2>{en ? 'An outage is not a hack' : 'Διακοπή δεν σημαίνει hack'}</h2>
          <ul>
            <li>{en ? 'When an app is down, the cause is usually a technical fault on the company side. Not being able to send messages does not mean your account was taken over.' : 'Όταν μια εφαρμογή «πέφτει», συνήθως φταίει τεχνική βλάβη στην πλευρά της εταιρείας. Αν δεν στέλνονται μηνύματα, δεν σημαίνει ότι ο λογαριασμός σου παραβιάστηκε.'}</li>
            <li>{en ? 'You do not need to change your password unless the notice says data was leaked. Wait and try again later; restarting the app or phone rarely helps.' : 'Δεν χρειάζεται να αλλάξεις κωδικό, εκτός αν η ειδοποίηση αναφέρει διαρροή δεδομένων. Περίμενε και ξαναπροσπάθησε αργότερα· η επανεκκίνηση της εφαρμογής ή του κινητού σπάνια βοηθά.'}</li>
            <li>{en ? 'Beware of messages during an outage saying your account is blocked, or offering a "fix" link or app. Those are scams.' : 'Πρόσεχε μηνύματα την ώρα μιας διακοπής που λένε ότι ο λογαριασμός σου μπλοκαρίστηκε ή σου στέλνουν σύνδεσμο ή εφαρμογή «επιδιόρθωσης». Είναι απάτες.'}</li>
          </ul>
        </div>
      )}

      {cyber && !outage && (
        <div className="extra-box">
          <h2>{en ? 'What to do now' : 'Τι να κάνεις τώρα'}</h2>
          <ul>
            <li>{en ? 'If you have an account with the service: change its password now, and every other account that uses the same password.' : 'Αν έχεις λογαριασμό στην υπηρεσία: άλλαξε τώρα τον κωδικό, και όλους τους άλλους λογαριασμούς που έχουν τον ίδιο κωδικό.'}</li>
            <li>{en ? 'Turn on two-step verification (2FA), preferably with an authenticator app instead of SMS.' : 'Ενεργοποίησε επαλήθευση σε δύο βήματα (2FA), κατά προτίμηση με εφαρμογή authenticator και όχι με SMS.'}</li>
            <li>{en ? 'Be careful with messages that mention the incident: attackers use it to send fake emails and SMS. Open the service only by typing its address yourself.' : 'Πρόσεχε μηνύματα που αναφέρουν το περιστατικό: οι επιτιθέμενοι το εκμεταλλεύονται για ψεύτικα email και SMS. Άνοιγε την υπηρεσία μόνο πληκτρολογώντας εσύ τη διεύθυνση.'}</li>
            <li>{en ? 'Never give passwords or one-time codes to anyone who contacts you, even if they say they are from the service or the police.' : 'Μην δώσεις ποτέ κωδικούς ή μοναδικούς κωδικούς επιβεβαίωσης σε όποιον σε καλέσει, ακόμα κι αν λέει ότι είναι από την υπηρεσία ή την αστυνομία.'}</li>
            <li><a href="/guide#cyber">{en ? 'Full step-by-step guide' : 'Αναλυτικός οδηγός βήμα προς βήμα'}</a></li>
          </ul>
        </div>
      )}

      {!cyber && (<>
      <div className="extra-box">
        <h2>{en ? 'Is it the product you have?' : 'Είναι το δικό σου προϊόν;'}</h2>
        <ul>
          <li>{en ? 'Compare the name and pack size.' : 'Σύγκρινε την ονομασία και το μέγεθος της συσκευασίας.'}</li>
          <li>{en ? 'Compare the batch (LOT) number and the expiry date.' : 'Σύγκρινε τον αριθμό παρτίδας (LOT) και την ημερομηνία λήξης.'}</li>
          <li>{en ? 'If it matches, do not use it. Return it to the shop or contact the company.' : 'Αν ταιριάζει, μην το χρησιμοποιήσεις. Επέστρεψέ το στο κατάστημα ή επικοινώνησε με την εταιρεία.'}</li>
          {a.category_el === 'Φάρμακα & Ιατροτεχνολογικά' && (
            <li>{en ? 'Do not stop prescribed treatment on your own: ask your doctor or pharmacist.' : 'Μη διακόψεις μόνος σου συνταγογραφημένη αγωγή: ρώτα τον γιατρό ή τον φαρμακοποιό σου.'}</li>
          )}
        </ul>
      </div>

      <div className="extra-box">
        <label htmlFor="lot"><b>{en ? 'Check your batch number' : 'Έλεγξε τον αριθμό παρτίδας σου'}</b></label>
        <input id="lot" className="lot-input" value={lot} onChange={(e) => setLot(e.target.value)} placeholder={en ? 'LOT / batch from the pack' : 'LOT / παρτίδα από τη συσκευασία'} autoComplete="off" maxLength={40} />
        {typed.length >= 3 && (
          <p role="status" className={lotHit ? 'lot-yes' : 'extra-note'}>
            {lotHit
              ? (en ? '⚠ This number appears in the notice. Do not use the product.' : '⚠ Ο αριθμός εμφανίζεται στην ειδοποίηση. Μη χρησιμοποιήσεις το προϊόν.')
              : (en ? 'Not found in our summary. This is not a guarantee: compare with the official notice, which may list more batches.' : 'Δεν βρέθηκε στην περίληψή μας. Δεν είναι εγγύηση: σύγκρινε με την επίσημη ανακοίνωση, που μπορεί να έχει περισσότερες παρτίδες.')}
          </p>
        )}
      </div>

      <details className="extra-box">
        <summary>{en ? 'What do the severity levels mean?' : 'Τι σημαίνουν οι βαθμοί σοβαρότητας;'}</summary>
        <ul>
          <li><b>5</b> {en ? 'Serious danger, for example a dangerous bacterium or toxin.' : 'Σοβαρός κίνδυνος, π.χ. επικίνδυνο βακτήριο ή τοξίνη.'}</li>
          <li><b>4</b> {en ? 'Health risk stated by the authority.' : 'Κίνδυνος για την υγεία που αναφέρει η αρχή.'}</li>
          <li><b>3</b> {en ? 'Quality defect or caution, no stated health risk.' : 'Ελάττωμα ποιότητας ή προσοχή, χωρίς δηλωμένο κίνδυνο υγείας.'}</li>
          <li><b>2</b> {en ? 'Labelling, packaging or administrative reason.' : 'Λόγος επισήμανσης, συσκευασίας ή διοικητικός.'}</li>
          <li><b>1</b> {en ? 'Precautionary.' : 'Προληπτική ενέργεια.'}</li>
        </ul>
        <p>{en ? 'The rating is an estimate based on the wording of the official notice.' : 'Η βαθμολογία είναι εκτίμηση βάσει του κειμένου της επίσημης ανακοίνωσης.'} <a href="/sources#levels">{en ? 'More' : 'Περισσότερα'}</a></p>
      </details>
      </>)}

      <p className="extra-note">
        {en
          ? 'This text is an automatic simplification of the official notice. The wording of the official source prevails.'
          : 'Το κείμενο είναι αυτόματη απλοποίηση της επίσημης ανακοίνωσης. Ισχύει το κείμενο της επίσημης πηγής.'}
        {' '}{en ? 'Recorded on asfales.gr' : 'Καταγράφηκε στο asfales.gr'}: {recorded}.
      </p>

      <div className="actions no-print">
        <button type="button" className="btn btn-ghost" onClick={() => window.print()}>{en ? 'Print' : 'Εκτύπωση'}</button>
        <button type="button" className="btn btn-ghost" onClick={copyPost}>
          {copied ? (en ? 'Copied' : 'Αντιγράφηκε') : en ? 'Copy post text' : 'Αντιγραφή κειμένου για ανάρτηση'}
        </button>
        <a className="btn btn-ghost" href={`mailto:contact@asfales.gr?subject=${encodeURIComponent(`${en ? 'Correction' : 'Διόρθωση'}: ${a.id}`)}`}>
          {en ? 'Report an error' : 'Αναφορά λάθους'}
        </a>
      </div>
    </section>
  );
}
