'use client';
import { useLang } from './LangProvider';

const SECTIONS = [
  {
    el: { h: 'Σκοπός της υπηρεσίας', p: ['Το asfales.gr συγκεντρώνει επίσημες ανακοινώσεις ανάκλησης τροφίμων και καταναλωτικών προϊόντων και ειδοποιήσεις για την ποιότητα του πόσιμου νερού. Είναι αμιγώς ενημερωτική υπηρεσία.'] },
    en: { h: 'Purpose', p: ['asfales.gr gathers official food and consumer product recall notices and drinking water quality advisories. It is an information service only.'] },
  },
  {
    el: { h: 'Cookies και δεδομένα', p: [
      'Δεν χρησιμοποιούμε cookies παρακολούθησης ή διαφημιστικά cookies, ούτε ζητάμε λογαριασμό ή προσωπικά στοιχεία. Μετράμε μόνο συνολικές επισκέψεις με το Cloudflare Web Analytics, που δεν χρησιμοποιεί cookies και δεν δημιουργεί προφίλ χρηστών. Γι’ αυτό δεν εμφανίζεται banner cookies.',
      'Η επιλογή γλώσσας και η απόρριψη της πρότασης εγκατάστασης αποθηκεύονται μόνο στη συσκευή σας, στον τοπικό χώρο αποθήκευσης του προγράμματος περιήγησης, και δεν αποστέλλονται σε εμάς.',
      'Επιπλέον, μετράμε ανώνυμα τις σελίδες που προβάλλονται και τα κλικ σε συνδέσμους (εξωτερικούς και εσωτερικούς), χωρίς cookies. Δεν αποθηκεύουμε διεύθυνση IP, ούτε ονόματα ή email. Για να μετράμε μοναδικούς επισκέπτες χρησιμοποιούμε ένα ανώνυμο αναγνωριστικό που προκύπτει από κατακερματισμό και αλλάζει κάθε μέρα, και δεν μπορεί να αντιστραφεί. Αποθηκεύουμε επίσης τη χώρα, τον τύπο συσκευής, τη γλώσσα και τον ιστότοπο από τον οποίο ήρθες. Δεν μετράμε όσους έχουν ενεργοποιήσει το Do Not Track ή το Global Privacy Control. Τα δεδομένα διαγράφονται μετά από περίπου 13 μήνες.',
      'Η υπηρεσία φιλοξενείται στο Cloudflare, το οποίο μπορεί να καταγράφει τεχνικά δεδομένα αιτημάτων (π.χ. διεύθυνση IP, ώρα, σελίδα) για λόγους ασφάλειας και λειτουργίας του δικτύου διανομής (CDN). Περισσότερα στην πολιτική απορρήτου του Cloudflare.',
      'Αν χρησιμοποιήσεις τον έλεγχο διαρροών email, η διεύθυνση στέλνεται από το πρόγραμμα περιήγησής σου απευθείας στο XposedOrNot (xposedornot.com). Δεν περνά από τους δικούς μας servers και δεν την αποθηκεύουμε. Ισχύει η πολιτική απορρήτου του XposedOrNot.',
      'Αν ενεργοποιήσεις ειδοποιήσεις στο κινητό, αποθηκεύουμε μόνο τη διεύθυνση που δίνει το πρόγραμμα περιήγησής σου για τη λήψη τους και την περιοχή που διάλεξες. Δεν ζητάμε όνομα ή email και μπορείς να τις απενεργοποιήσεις οποιαδήποτε στιγμή από το ίδιο κουμπί.'] },
    en: { h: 'Cookies and data', p: [
      'We use no tracking cookies or advertising cookies, and we do not ask for an account or personal details. We only count overall visits with Cloudflare Web Analytics, which uses no cookies and builds no user profiles. That is why there is no cookie banner.',
      'Your language choice and your dismissal of the install prompt are stored only on your device, in your browser’s local storage, and are never sent to us.',
      'We also count, anonymously, which pages are viewed and which links (external and internal) are clicked, without cookies. We do not store IP addresses, names or emails. To count unique visitors we use an anonymous, non-reversible hash identifier that changes every day. We also store the country, device type, language and the site you came from. We do not count visitors who enable Do Not Track or Global Privacy Control. Data is deleted after about 13 months.',
      'The service is hosted on Cloudflare, which may log technical request data (such as IP address, time and page) for CDN operation and security. See Cloudflare’s privacy policy for details.',
      'If you use the email leak check, the address is sent from your browser directly to XposedOrNot (xposedornot.com). It does not pass through our servers and we do not store it. XposedOrNot’s privacy policy applies.',
      'If you turn on mobile notifications, we store only the address your browser gives us to deliver them and the region you chose. We do not ask for a name or email, and you can turn them off at any time with the same button.'] },
  },
  {
    el: { h: 'Πηγές και επαναχρησιμοποίηση δεδομένων', p: ['Οι πληροφορίες προέρχονται από δημόσιους φορείς: τον Ενιαίο Φορέα Ελέγχου Τροφίμων (ΕΦΕΤ), το Ευρωπαϊκό Σύστημα Ταχείας Ειδοποίησης για Τρόφιμα και Ζωοτροφές (EU RASFF) της Ευρωπαϊκής Επιτροπής και τις Δημοτικές Επιχειρήσεις Ύδρευσης και Αποχέτευσης (ΔΕΥΑ). Η επαναχρησιμοποίηση γίνεται σύμφωνα με το πλαίσιο για τα ανοικτά δεδομένα και την περαιτέρω χρήση πληροφοριών του δημόσιου τομέα. Κάθε ειδοποίηση αναφέρει την πηγή, τον κωδικό αναφοράς, την ημερομηνία δημοσίευσης και σύνδεσμο προς την αρχική ανακοίνωση.'] },
    en: { h: 'Sources and data reuse', p: ['Information comes from public bodies: the Hellenic Food Authority (EFET), the European Commission’s Rapid Alert System for Food and Feed (EU RASFF), and Greek municipal water and sewerage utilities (DEYA). Reuse follows the open data and public sector information reuse framework. Every alert states its source, reference code, publication date and a link to the original notice.'] },
  },
  {
    el: { h: 'Περιλήψεις από τεχνητή νοημοσύνη', p: ['Οι σύντομες περιλήψεις και οι μεταφράσεις παράγονται με τη βοήθεια τεχνητής νοημοσύνης και ενδέχεται να περιέχουν λάθη. Η επίσημη ανακοίνωση της πηγής υπερισχύει πάντα· ελέγξτε την πριν από οποιαδήποτε ενέργεια.'] },
    en: { h: 'AI-generated summaries', p: ['Short summaries and translations are produced with the help of artificial intelligence and may contain errors. The source’s official notice always prevails; check it before acting.'] },
  },
  {
    el: { h: 'Αποποίηση ευθύνης', p: ['Το περιεχόμενο είναι ενημερωτικό και δεν αποτελεί ιατρική ή νομική συμβουλή. Το asfales.gr δεν είναι επίσημη υπηρεσία και δεν συνδέεται με τον ΕΦΕΤ, την Ευρωπαϊκή Επιτροπή ή οποιαδήποτε ΔΕΥΑ. Αν καταναλώσατε προϊόν που αφορά ανάκληση και αισθάνεστε αδιαθεσία, επικοινωνήστε με τον γιατρό σας· σε επείγουσα ανάγκη καλέστε το 112. Δεν εγγυόμαστε την πληρότητα ή την επικαιρότητα των ειδοποιήσεων.'] },
    en: { h: 'Disclaimer', p: ['Content is informational and is not medical or legal advice. asfales.gr is not an official service and is not affiliated with EFET, the European Commission or any water utility. If you consumed a recalled product and feel unwell, contact your doctor; in an emergency call 112. We do not guarantee that alerts are complete or up to date.'] },
  },
  {
    el: { h: 'Επικοινωνία', p: ['Για ερωτήσεις, διορθώσεις ή αιτήματα (για παράδειγμα αφαίρεση ή ενημέρωση μιας ειδοποίησης), γράψτε μας στο contact@asfales.gr.', 'Διαχειριστής της ιστοσελίδας: Angel123 (ψευδώνυμο).'] },
    en: { h: 'Contact', p: ['For questions, corrections or requests (for example removing or updating an alert), write to contact@asfales.gr.', 'Website operator: Angel123 (nickname).'] },
  },
];

export default function PrivacyContent() {
  const { lang, t } = useLang();
  return (
    <article className="prose">
      <h1>{t('privacy')}</h1>
      {SECTIONS.map((s) => (
        <section key={s.en.h}>
          <h2>{s[lang].h}</h2>
          {s[lang].p.map((para) => <p key={para}>{para}</p>)}
        </section>
      ))}
    </article>
  );
}
