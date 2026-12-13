'use client';
import { useState } from 'react';
import { useLang } from './LangProvider';
import { CYBER_CATEGORY, HEALTH_CATEGORY } from '@/lib/nomoi';
import type { Alert } from '@/lib/db';

type L = [string, string]; // [el, en]
interface Plan { title: L; steps: L[]; more?: { href: string; label: L } }

const CYBER_GUIDE = { href: '/guide#cyber', label: ['Αναλυτικός οδηγός βήμα προς βήμα', 'Full step-by-step guide'] as L };

const OUTAGE: Plan = {
  title: ['Διακοπή δεν σημαίνει hack', 'An outage is not a hack'],
  steps: [
    ['Συνήθως φταίει τεχνική βλάβη στην πλευρά της εταιρείας. Αν δεν στέλνονται μηνύματα, δεν σημαίνει ότι ο λογαριασμός σου παραβιάστηκε.', 'It is usually a technical fault on the company side. Not being able to send messages does not mean your account was taken over.'],
    ['Δεν χρειάζεται να αλλάξεις κωδικό, εκτός αν η ειδοποίηση αναφέρει διαρροή δεδομένων.', 'You do not need to change your password unless the notice says data was leaked.'],
    ['Περίμενε και ξαναπροσπάθησε αργότερα. Έλεγξε την επίσημη σελίδα κατάστασης της υπηρεσίας.', 'Wait and try again later. Check the service’s official status page.'],
    ['Πρόσεχε μηνύματα την ώρα της διακοπής που λένε ότι ο λογαριασμός σου μπλοκαρίστηκε ή σου στέλνουν σύνδεσμο «επιδιόρθωσης». Είναι απάτες.', 'Beware of messages during an outage saying your account is blocked or sending a “fix” link. Those are scams.'],
  ],
};

const BREACH: Plan = {
  title: ['Τι να κάνεις τώρα', 'What to do now'],
  steps: [
    ['Άλλαξε τον κωδικό σου στην υπηρεσία και σε κάθε άλλον λογαριασμό που έχει τον ίδιο κωδικό.', 'Change your password on the service and on every other account that uses the same one.'],
    ['Ενεργοποίησε επαλήθευση σε δύο βήματα (2FA), κατά προτίμηση με εφαρμογή authenticator και όχι με SMS.', 'Turn on two-step verification (2FA), preferably with an authenticator app instead of SMS.'],
    ['Έλεγξε το email σου στο haveibeenpwned.com για να δεις αν εμφανίζεται σε διαρροές.', 'Check your email at haveibeenpwned.com to see whether it appears in breaches.'],
    ['Πρόσεχε email και SMS που αναφέρουν το περιστατικό: τα χρησιμοποιούν οι απατεώνες. Άνοιγε την υπηρεσία πληκτρολογώντας εσύ τη διεύθυνση.', 'Be careful with emails and SMS that mention the incident: scammers use it. Open the service by typing its address yourself.'],
    ['Μην δώσεις ποτέ κωδικούς ή κωδικούς μίας χρήσης σε όποιον σε καλέσει, ακόμα κι αν λέει ότι είναι από την υπηρεσία, την τράπεζα ή την αστυνομία.', 'Never give passwords or one-time codes to anyone who contacts you, even if they say they are from the service, your bank or the police.'],
  ],
  more: CYBER_GUIDE,
};

const HOLD: Plan = {
  title: ['Η επίθεση συνεχίζεται: τι να κάνεις τώρα', 'The attack is ongoing: what to do now'],
  steps: [
    ['Διάβασε την επίσημη ανακοίνωση και ακολούθησε ό,τι λέει. Σε αυτό το περιστατικό η οδηγία είναι να περιμένεις νεότερη ενημέρωση.', 'Read the official notice and follow it. For this incident the advice is to wait for a further update.'],
    ['Μην αλλάξεις ακόμη τον κωδικό της επηρεαζόμενης υπηρεσίας. Αν οι επιτιθέμενοι είναι ακόμη μέσα, ένας νέος κωδικός μπορεί να υποκλαπεί ξανά.', 'Do not change the password of the affected service yet. If the attackers are still inside, a new password could be captured again.'],
    ['Αν χρησιμοποιείς τον ίδιο κωδικό και σε ΑΛΛΕΣ υπηρεσίες, μπορείς να τον αλλάξεις εκεί ήδη τώρα, εκτός αν η πηγή λέει το αντίθετο.', 'If you use the same password on OTHER services, you can change it there now, unless the source says otherwise.'],
    ['Στο μεταξύ μην πατάς συνδέσμους σε μηνύματα που αναφέρουν το περιστατικό και μην δίνεις κωδικούς ή κωδικούς μίας χρήσης σε κανέναν.', 'Meanwhile do not click links in messages about the incident and do not give passwords or one-time codes to anyone.'],
    ['Κοίταξε τις κινήσεις και τις ρυθμίσεις του λογαριασμού σου και ενημέρωσε την αρχή ή την τράπεζα αν δεις κάτι που δεν έκανες εσύ.', 'Check your account activity and settings, and tell the authority or your bank if you see anything you did not do.'],
    ['Όταν βγει η επόμενη επίσημη ενημέρωση ή άρση, τότε άλλαξε τον κωδικό και ενεργοποίησε επαλήθευση σε δύο βήματα (2FA).', 'When the next official update or all-clear is out, then change the password and turn on two-step verification (2FA).'],
  ],
};

// Attack on the Greek state services (Taxisnet, gov.gr, ΑΑΔΕ): same hold, with the lockout warning
const HOLD_GOV: Plan = {
  title: ['Κυβερνοεπίθεση σε κρατικές υπηρεσίες: τι να κάνεις τώρα', 'Attack on state services: what to do now'],
  steps: [
    ['Περίμενε νεότερη ενημέρωση από τους αρμόδιους φορείς (gov.gr, ΑΑΔΕ, Αστυνομία) ή από τα ειδησεογραφικά δελτία. Η επίθεση θεωρείται σε εξέλιξη.', 'Wait for a further update from the authorities (gov.gr, the tax authority, the Police) or the news. The attack is considered ongoing.'],
    ['Μην αλλάξεις τώρα κωδικούς στο Taxisnet ή στο gov.gr. Αν οι επιτιθέμενοι είναι ακόμη μέσα, ο νέος κωδικός μπορεί να υποκλαπεί ξανά.', 'Do not change your Taxisnet or gov.gr passwords now. If the attackers are still inside, the new password could be captured again.'],
    ['Προσοχή: αν προσπαθήσεις να αλλάξεις κωδικό τώρα, ο λογαριασμός μπορεί να κλειδώσει και να χρειαστείς νέο κλειδάριθμο.', 'Warning: if you try to change the password now, the account may lock and you may need a new key number (κλειδάριθμος).'],
    ['Αν χρησιμοποιείς τον ίδιο κωδικό και σε ΑΛΛΕΣ υπηρεσίες, μπορείς να τον αλλάξεις εκεί ήδη τώρα.', 'If you use the same password on OTHER services, you can change it there now.'],
    ['Μην πατάς συνδέσμους σε SMS ή email που αναφέρουν την επίθεση ή «επιστροφές φόρου», και μην δίνεις κωδικούς σε κανέναν.', 'Do not click links in SMS or emails that mention the attack or «tax refunds», and do not give codes to anyone.'],
    ['Όταν βγει επίσημη ενημέρωση ή άρση, τότε άλλαξε τον κωδικό και ενεργοποίησε επαλήθευση σε δύο βήματα όπου υπάρχει.', 'When an official update or all-clear is out, then change the password and turn on two-step verification where available.'],
  ],
};

// Data leaked but NO passwords or logins involved (for example ΑΜΚΑ, ΑΦΜ, names, prescriptions)
const BREACH_NOPASS: Plan = {
  title: ['Διαρροή δεδομένων χωρίς κωδικούς: τι να κάνεις', 'Data leak without passwords: what to do'],
  steps: [
    ['Δεν χρειάζεται να αλλάξεις κωδικό: η ανακοίνωση δεν αναφέρει διαρροή κωδικών ή λογαριασμών.', 'You do not need to change a password: the notice does not mention passwords or accounts being leaked.'],
    ['Ο ΑΜΚΑ, ο ΑΦΜ και τα στοιχεία ταυτότητας δεν αλλάζουν, άρα δεν υπάρχει κάτι που μπορείς να κάνεις για τους ίδιους τους αριθμούς.', 'ΑΜΚΑ, tax numbers and ID details cannot be changed, so there is nothing to do about the numbers themselves.'],
    ['Το πραγματικό ρίσκο είναι κλήσεις, SMS ή email που παριστάνουν τον οργανισμό ή την υπηρεσία και χρησιμοποιούν τα στοιχεία σου για να φανούν αληθινά. Μην απαντάς και μην πατάς συνδέσμους.', 'The real risk is calls, SMS or emails that pretend to be the organisation and use your details to look real. Do not reply and do not click links.'],
    ['Μην δίνεις ποτέ κωδικούς μίας χρήσης, κωδικούς e-banking ή στοιχεία κάρτας σε κανέναν που σε καλεί ή σου γράφει.', 'Never give one-time codes, e-banking codes or card details to anyone who calls or writes to you.'],
    ['Διάβασε την επίσημη ανακοίνωση του οργανισμού. Μπορείς να ζητήσεις γραπτά από αυτόν να σου πει αν περιλαμβάνεσαι, και να απευθυνθείς στην Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα.', 'Read the organisation’s official notice. You can ask it in writing whether you are affected, and you can contact the Hellenic Data Protection Authority.'],
  ],
};

const SCAM: Plan = {
  title: ['Πώς προστατεύεσαι από την απάτη', 'How to protect yourself from the scam'],
  steps: [
    ['Μην πατάς συνδέσμους και μην ανοίγεις συνημμένα από μηνύματα που δεν περίμενες. Άνοιγε την υπηρεσία πληκτρολογώντας εσύ τη διεύθυνση.', 'Do not click links or open attachments in unexpected messages. Open the service by typing its address yourself.'],
    ['Καμία τράπεζα, εταιρεία κούριερ ή δημόσια υπηρεσία δεν ζητά κωδικούς, PIN ή κωδικούς μίας χρήσης (OTP) με SMS ή τηλέφωνο.', 'No bank, courier or public service asks for passwords, PINs or one-time codes (OTP) by SMS or phone.'],
    ['Αν έδωσες στοιχεία: άλλαξε αμέσως τον κωδικό και, αν αφορά κάρτα ή e-banking, κάλεσε την τράπεζα για να τη μπλοκάρει.', 'If you gave details: change the password at once and, for a card or e-banking, call your bank to block it.'],
    ['Μην εγκαταστήσεις εφαρμογή «απομακρυσμένης υποστήριξης» που σου ζητούν από το τηλέφωνο.', 'Do not install a “remote support” app that a caller asks for.'],
    ['Κάνε αναφορά στη Δίωξη Ηλεκτρονικού Εγκλήματος (cyberalert.gr) και διέγραψε το μήνυμα.', 'Report it to the Cyber Crime Unit (cyberalert.gr) and delete the message.'],
  ],
  more: CYBER_GUIDE,
};

const VULN: Plan = {
  title: ['Τι να κάνεις', 'What to do'],
  steps: [
    ['Ενημέρωσε την εφαρμογή, το λειτουργικό ή τη συσκευή στην τελευταία έκδοση από το επίσημο κατάστημα ή τις Ρυθμίσεις.', 'Update the app, operating system or device to the latest version from the official store or Settings.'],
    ['Ενεργοποίησε τις αυτόματες ενημερώσεις.', 'Turn on automatic updates.'],
    ['Αν δεν υπάρχει ακόμη ενημέρωση, ακολούθησε τις οδηγίες του κατασκευαστή στην ανακοίνωση και απενεργοποίησε τη λειτουργία που αφορά, αν το προτείνει.', 'If no update exists yet, follow the vendor’s instructions in the notice and turn off the affected feature if it suggests so.'],
    ['Κατέβαζε λογισμικό μόνο από επίσημες πηγές.', 'Only download software from official sources.'],
  ],
  more: CYBER_GUIDE,
};

const FOOD: Plan = {
  title: ['Τι να κάνεις', 'What to do'],
  steps: [
    ['Σύγκρινε την ονομασία, το μέγεθος της συσκευασίας, την παρτίδα (LOT) και την ημερομηνία λήξης με την ανακοίνωση.', 'Compare the name, pack size, batch (LOT) number and expiry date with the notice.'],
    ['Αν ταιριάζει, μην το φας και μην το πιεις. Μην το δώσεις σε άλλον και μην το πετάξεις ανοιχτό.', 'If it matches, do not eat or drink it. Do not give it to anyone and do not leave it open in the bin.'],
    ['Επέστρεψέ το στο κατάστημα αγοράς ή επικοινώνησε με την εταιρεία. Κράτησε την απόδειξη, αν την έχεις.', 'Return it to the shop or contact the company. Keep the receipt if you have it.'],
    ['Αν το έχεις ήδη καταναλώσει και έχεις συμπτώματα (εμετός, διάρροια, πυρετός, αλλεργική αντίδραση), ζήτησε ιατρική συμβουλή.', 'If you already consumed it and have symptoms (vomiting, diarrhoea, fever, allergic reaction), seek medical advice.'],
  ],
};

const BABY: Plan = {
  ...FOOD,
  steps: [
    ...FOOD.steps.slice(0, 2),
    ['Μην ετοιμάσεις άλλο μπουκάλι από αυτή την παρτίδα. Ζήτησε από παιδίατρο συμβουλή για εναλλακτικό γάλα ή τροφή.', 'Do not prepare another bottle from this batch. Ask your paediatrician about an alternative formula or food.'],
    FOOD.steps[2],
    FOOD.steps[3],
  ],
};

const GOODS: Plan = {
  title: ['Τι να κάνεις', 'What to do'],
  steps: [
    ['Βρες το μοντέλο, τον κωδικό ή την παρτίδα πάνω στο προϊόν ή τη συσκευασία και σύγκρινέ τα με την ανακοίνωση.', 'Find the model, code or batch on the product or pack and compare it with the notice.'],
    ['Αν ταιριάζει, σταμάτα να το χρησιμοποιείς και κράτα το μακριά από παιδιά.', 'If it matches, stop using it and keep it away from children.'],
    ['Ακολούθησε τις οδηγίες της ανακοίνωσης: επιστροφή, αντικατάσταση ή επισκευή. Συνήθως είναι δωρεάν.', 'Follow the notice: return, replacement or repair. It is usually free of charge.'],
    ['Αν έχει προκληθεί τραυματισμός ή ζημιά, επικοινώνησε με την εταιρεία και ενημέρωσε τον ΕΦΕΤ ή την Ελληνική Αρχή Καταναλωτή.', 'If there was an injury or damage, contact the company and report it to the competent consumer authority.'],
  ],
};

const COSMETIC: Plan = {
  title: ['Τι να κάνεις', 'What to do'],
  steps: [
    ['Σύγκρινε την ονομασία και την παρτίδα (LOT) με την ανακοίνωση.', 'Compare the name and batch (LOT) with the notice.'],
    ['Αν ταιριάζει, σταμάτα να το χρησιμοποιείς.', 'If it matches, stop using it.'],
    ['Αν είχες ερεθισμό, αντίδραση ή συμπτώματα, ζήτησε συμβουλή γιατρού ή φαρμακοποιού.', 'If you had irritation, a reaction or symptoms, ask a doctor or pharmacist.'],
    ['Επέστρεψέ το στο κατάστημα ή επικοινώνησε με την εταιρεία.', 'Return it to the shop or contact the company.'],
  ],
};

const VEHICLE: Plan = {
  title: ['Τι να κάνεις', 'What to do'],
  steps: [
    ['Έλεγξε αν το όχημά σου είναι στην ανάκληση με τον αριθμό πλαισίου (VIN) που αναγράφεται στην άδεια κυκλοφορίας.', 'Check whether your vehicle is covered using the VIN shown on your registration papers.'],
    ['Επικοινώνησε με τον εξουσιοδοτημένο αντιπρόσωπο ή το συνεργείο της μάρκας για να κλείσεις ραντεβού. Η επισκευή της ανάκλησης είναι συνήθως δωρεάν.', 'Contact the brand’s authorised dealer or workshop to book an appointment. A recall repair is usually free.'],
    ['Αν η ανακοίνωση λέει να μην οδηγείς το όχημα, μην το οδηγήσεις μέχρι την επισκευή.', 'If the notice says not to drive the vehicle, do not drive it until it is repaired.'],
  ],
};

const MED: Plan = {
  title: ['Τι να κάνεις', 'What to do'],
  steps: [
    ['Έλεγξε στη συσκευασία το όνομα, τη δοσολογία και τον αριθμό παρτίδας και σύγκρινέ τα με την ανακοίνωση.', 'Check the name, strength and batch number on the pack and compare them with the notice.'],
    ['Μη διακόψεις μόνος σου συνταγογραφημένη αγωγή. Ρώτα πρώτα τον γιατρό ή τον φαρμακοποιό σου.', 'Do not stop prescribed treatment on your own. Ask your doctor or pharmacist first.'],
    ['Αν η παρτίδα ταιριάζει, πήγαινε στο φαρμακείο για αντικατάσταση ή οδηγίες και μην τη χρησιμοποιήσεις μέχρι να σε συμβουλεύσουν.', 'If the batch matches, go to the pharmacy for a replacement or instructions and do not use it until advised.'],
    ['Αν έχεις ανεπιθύμητες ενέργειες, ενημέρωσε τον γιατρό σου και δήλωσέ τες στον ΕΟΦ (Κίτρινη Κάρτα).', 'If you have side effects, tell your doctor and report them to EOF (Yellow Card).'],
  ],
};

const VET: Plan = {
  title: ['Τι να κάνεις', 'What to do'],
  steps: [
    ['Έλεγξε το όνομα και την παρτίδα στη συσκευασία και σύγκρινέ τα με την ανακοίνωση.', 'Check the name and batch on the pack and compare them with the notice.'],
    ['Ρώτα τον κτηνίατρό σου πριν διακόψεις ή συνεχίσεις τη θεραπεία του ζώου.', 'Ask your vet before stopping or continuing the animal’s treatment.'],
    ['Αν η παρτίδα ταιριάζει, μην τη δώσεις στο ζώο και επέστρεψέ την στο φαρμακείο ή στον κτηνίατρο.', 'If the batch matches, do not give it to the animal and return it to the pharmacy or vet.'],
    ['Αν το ζώο έχει συμπτώματα, επικοινώνησε άμεσα με κτηνίατρο.', 'If the animal has symptoms, contact a vet straight away.'],
  ],
};

const DEVICE: Plan = {
  title: ['Τι να κάνεις', 'What to do'],
  steps: [
    ['Βρες το μοντέλο και τον σειριακό ή την παρτίδα στη συσκευή ή τη συσκευασία και σύγκρινέ τα με την ανακοίνωση.', 'Find the model and serial or batch number on the device or pack and compare them with the notice.'],
    ['Μη σταματήσεις μόνος σου συσκευή που χρειάζεσαι για την υγεία σου (π.χ. αντλία, βηματοδότη, γλυκομετρητή). Επικοινώνησε πρώτα με τον γιατρό σου.', 'Do not stop a device you need for your health (for example a pump, pacemaker or glucose meter) on your own. Contact your doctor first.'],
    ['Ακολούθησε τις οδηγίες ασφαλείας του κατασκευαστή στην ανακοίνωση: ενημέρωση λογισμικού, αντικατάσταση ή επιστροφή.', 'Follow the manufacturer’s safety instructions in the notice: software update, replacement or return.'],
    ['Δήλωσε τυχόν περιστατικό στον κατασκευαστή και στον ΕΟΦ.', 'Report any incident to the manufacturer and to EOF.'],
  ],
};

const WATER: Plan = {
  title: ['Τι να κάνεις', 'What to do'],
  steps: [
    ['Διάβασε την ανακοίνωση για να δεις ποιες περιοχές αφορά και αν το νερό είναι ακατάλληλο για πόση, μαγείρεμα ή και για τα δύο.', 'Read the notice to see which areas it covers and whether the water is unfit for drinking, cooking or both.'],
    ['Αν δεν είναι πόσιμο, χρησιμοποίησε εμφιαλωμένο νερό για πόση, μαγείρεμα, βούρτσισμα δοντιών και βρεφικά γάλατα. Αν η ανακοίνωση το ζητά, βράσε το νερό και άφησέ το να κρυώσει πριν το πιεις.', 'If it is not drinkable, use bottled water for drinking, cooking, brushing teeth and baby formula. If the notice asks for it, boil the water and let it cool before drinking.'],
    ['Μην το δίνεις σε βρέφη, έγκυες ή ανοσοκατεσταλμένους χωρίς την πρόσθετη οδηγία της αρχής.', 'Do not give it to infants, pregnant women or immunocompromised people without the authority’s extra guidance.'],
    ['Περίμενε την επίσημη ανακοίνωση άρσης από τη ΔΕΥΑ ή τον δήμο πριν επιστρέψεις στην κανονική χρήση.', 'Wait for the official all-clear from the water utility or municipality before returning to normal use.'],
  ],
};

const QUAKE: Plan = {
  title: ['Τι να κάνεις', 'What to do'],
  steps: [
    ['Αν νιώσεις σεισμό: Σκύψε, Κάλυψε το κεφάλι και Κράτησε (κάτω από γερό τραπέζι ή δίπλα σε εσωτερικό τοίχο), μακριά από τζάμια και ράφια.', 'If you feel a quake: Drop, Cover and Hold On (under a sturdy table or by an inside wall), away from windows and shelves.'],
    ['Μετά τον σεισμό μην χρησιμοποιείς ασανσέρ. Αν μυρίζεις γκάζι, κλείσε τον διακόπτη και βγες έξω.', 'After the quake do not use lifts. If you smell gas, shut it off and go outside.'],
    ['Περίμενε μετασεισμούς. Ενημερώσου από το 112, την Πολιτική Προστασία και το Γεωδυναμικό Ινστιτούτο.', 'Expect aftershocks. Follow 112, Civil Protection and the Geodynamic Institute.'],
    ['Στην παραλία, αν ο σεισμός είναι ισχυρός και μακρόσυρτος, απομακρύνσου από την ακτή προς υψηλότερο σημείο, χωρίς να περιμένεις προειδοποίηση.', 'On the coast, if the quake is strong and long, move to higher ground right away without waiting for a warning.'],
  ],
  more: { href: 'https://civilprotection.gov.gr/', label: ['Οδηγίες Πολιτικής Προστασίας', 'Civil Protection guidance'] },
};

export function planFor(a: Alert): Plan {
  if (a.domain_type === 'hazard') return QUAKE;
  if (a.category_el === CYBER_CATEGORY) {
    if (a.subcategory_el === 'Διακοπές υπηρεσιών') return OUTAGE;
    // a hold applies while the incident is fresh; later, the source may have a newer update
    if (a.cyber_status === 'hold' && Date.now() - new Date(a.published_at).getTime() < 7 * 86400000) {
      return /taxis|ταξις|ααδε|aade|gov\.gr/i.test(`${a.brand_name ?? ''} ${a.title_el}`) ? HOLD_GOV : HOLD;
    }
    if (a.cyber_status === 'nopass' && a.subcategory_el === 'Διαρροές δεδομένων') return BREACH_NOPASS;
    if (a.subcategory_el === 'Απάτες & Phishing') return SCAM;
    if (a.subcategory_el === 'Ευπάθειες & Ενημερώσεις') return VULN;
    return BREACH;
  }
  if (a.domain_type === 'water') return WATER;
  if (a.category_el === HEALTH_CATEGORY) {
    if (a.subcategory_el === 'Κτηνιατρικά Φάρμακα') return VET;
    if (a.subcategory_el === 'Ιατροτεχνολογικά') return DEVICE;
    return MED;
  }
  if (a.subcategory_el === 'Βρεφικές Τροφές') return BABY;
  if (a.category_el === 'Τρόφιμα' || a.category_el === 'Ποτά') return FOOD;
  if (a.category_el === 'Οχήματα') return VEHICLE;
  if (a.category_el === 'Καλλυντικά & Συμπληρώματα') return COSMETIC;
  return GOODS;
}

/** A button on the card that opens the correct next steps for this kind of notice. */
export default function WhatToDo({ alert: a }: { alert: Alert }) {
  const { lang } = useLang();
  const en = lang === 'en';
  const [open, setOpen] = useState(false);
  const plan = planFor(a);
  const i = en ? 1 : 0;
  const id = `todo-${a.id}`;
  return (
    <>
      <button type="button" className="btn btn-todo" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
        {open ? '▾' : '▸'} {en ? 'What to do' : 'Τι να κάνεις'}
      </button>
      {open && (
        <div id={id} className="todo-panel" role="region" aria-label={plan.title[i]}>
          <h3>{plan.title[i]}</h3>
          <ol>
            {plan.steps.map((s, k) => <li key={k}>{s[i]}</li>)}
          </ol>
          {plan.more && <p><a href={plan.more.href}>{plan.more.label[i]}</a></p>}
          <p className="extra-note">{en ? 'General guidance. The official notice and your doctor, pharmacist or authority prevail.' : 'Γενικές οδηγίες. Ισχύουν η επίσημη ανακοίνωση και οι οδηγίες γιατρού, φαρμακοποιού ή της αρχής.'}</p>
        </div>
      )}
    </>
  );
}
