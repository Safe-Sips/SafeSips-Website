// All site copy, in both languages. Keep the two objects in step.
// Claim rules (see the project's master file): "possible signal", never "safe drink";
// no detection times, accuracy figures or guarantees until an independent lab has measured them.

const CZECH = 'https://english.radio.cz/third-people-mostly-women-have-experience-drink-spiking-new-czech-survey-shows-8845991';
const UK = 'https://www.gov.uk/guidance/spiking-advice-and-support';

export const en = {
  lang: 'en', dir: '', other: { lang: 'ro', href: '/ro/', label: 'RO', title: 'Versiunea în română' },
  title: 'SafeSips: your best party friend',
  desc: 'A pen that checks your drink for three spiking drugs and quietly tells you if something looks off. In development in Bucharest. Scroll through one night with it.',
  skip: 'Skip to the night', skipFilm: 'Skip the film',
  nav: [['#pen', 'The pen'], ['#how', 'How it works'], ['#app', 'The app'], ['#status', 'What’s real']],
  help: 'Need help now?', cta: 'Join the waitlist', menu: 'Menu', close: 'Close',
  soundOn: 'Turn sound on', soundOff: 'Turn sound off', clock: 'Time in the story',
  hero: {
    h: ['Your best', 'party friend'],
    p: 'SafeSips is a pen that checks your drink for three spiking drugs and quietly tells you if something looks off. We’re building it in Bucharest.',
    scroll: 'Scroll to start the night',
  },
  pen: {
    h: ['Looks like', 'a pen'],
    p: 'That’s the whole idea. Matte black, a clip, nothing that says “test”. It lives in your bag or pocket, and nobody asks about it.',
    drag: 'Drag to turn it',
  },
  open: {
    h: ['Until you', 'open it'],
    p: 'The body is reusable. The part that touches your drink is sealed and used once.',
    parts: ['Battery and Bluetooth', 'Light ring', 'Optical sensor', 'Single-use cartridge', 'Sampling tip'],
  },
  glasses: {
    h: ['One of these', 'was spiked'],
    p: 'Which one?', left: 'The left one', right: 'The right one',
    reveal: 'You can’t tell by looking. Nobody can.',
    stat: '<strong>336 of 1,041</strong> people in a Czech survey said they’d had a drink spiked. We looked for the Romanian number and couldn’t find one.',
    source: 'Beat Sexism, 2025. Exploratory, mostly Prague.', sourceUrl: CZECH,
  },
  dip: {
    h: ['Drop. Dip.', 'Detect.'],
    p: 'The tip takes in a tiny sample. You put the pen away and go back to your conversation.',
  },
  channels: {
    h: ['Three drugs,', 'three paths'],
    p: 'Inside, the sample splits into three channels, one for each drug we’re targeting. A sensor does the reading, so nobody has to judge colours in club light.',
    names: [['GHB', 'gold channel'], ['Ketamine', 'blue channel'], ['Rohypnol', 'magenta channel']],
  },
  signal: {
    h: ['The pen glows.', 'Your phone knows.'],
    p: 'It says “possible signal”, because that’s what it is. Enough reason to leave the glass and get your people.',
  },
  phone: {
    alt: 'Mock-up of the SafeSips app', now: 'now',
    title: 'Possible signal', body: 'Leave this drink. Want us to tell your people?',
    btn: 'Tell Ana and Mia', sent: 'Ana and Mia know',
    ana: 'I’m at the bar, coming to you', mia: 'Got your coat. Two minutes',
    map: 'Your circle', mapNote: 'Others see 200 m. Never your exact spot.', near: 'Help nearby', police: 'Police', pharm: '24/7 pharmacy',
    mock: 'Concept screen. Pen alerts aren’t built yet.', mock2: 'Illustration of the live app.',
  },
  app: {
    h: ['The app is', 'already out'],
    p: 'You don’t have to wait for the pen. Today you can share a blurred location, set check-ins that alert your contacts if you miss one, and find help nearby.',
    btn: 'Open the app',
  },
  dawn: {
    h: ['Everyone', 'got home'],
    p: 'Safety shouldn’t be a privilege. It should be something you can have in your pocket.',
  },
  form: {
    h: 'Put one in your pocket',
    p: 'Leave your email and we’ll write when there’s real progress.',
    name: 'Name (optional)', email: 'Email', submit: 'Join the waitlist', sending: 'Joining…',
    fine: 'Only for SafeSips updates. Reply to any email to be removed.', privacy: 'Privacy policy',
    bad: 'That email doesn’t look right. Check it and try again.',
    ok: 'You’re in. Check your inbox for a welcome email.', okSlow: 'You’re in. The welcome email may take a while.',
    dup: 'You’re already on the list. Thank you!',
    fail: 'That didn’t go through. Try again, or write to safesipss@gmail.com.',
    offline: 'We couldn’t reach the waitlist. Check your connection and try again.',
  },
  status: {
    h: ['What’s real', 'right now'],
    p: 'The pen you just watched is a 3D model. Here’s where the actual project stands.',
    rows: [
      ['The app', 'Live', 'Blurred location sharing, check-ins, safety reports, help nearby and first-aid steps. Free, in your browser.'],
      ['The chemistry', 'In research', 'Clean lab samples are the easy part. Real drinks bring sugar, acid, bubbles and colour, and a test has to cope with all of them.'],
      ['The pen', 'Not built yet', 'The design is set. The first working prototype comes after the chemistry holds up in real drinks.'],
      ['Accuracy', 'Not measured yet', 'We’ll publish figures once an independent lab has tested them, false alarms included.'],
    ],
    limitH: 'What it will never do',
    limits: [
      'Tell you a drink is safe. No quick test catches every drug at every dose.',
      'Replace a doctor, a lab or the police.',
      'Make spiking your job to prevent. The person who does it is responsible, always.',
    ],
  },
  tonight: {
    h: ['If it happens', 'tonight'],
    p: 'You don’t need a pen or an app for any of this.',
    call: 'Call 112', callNote: 'Free, anywhere in the EU',
    tabs: ['It’s me', 'It’s a friend'],
    me: [
      ['Tell someone right now', 'A friend, the bartender, security. Say “I think my drink was spiked.”'],
      ['Stay near people and light', 'Don’t go outside alone, and don’t leave with someone you don’t fully trust.'],
      ['Call 112 if you’re getting worse', 'If you can’t stay awake, can’t move properly or are struggling to breathe, don’t wait.'],
      ['Ask for a test quickly', 'Some drugs leave the body in under 12 hours. Keep the drink if you can.'],
    ],
    friend: [
      ['Stay with them', 'Not even a minute alone. Don’t let them leave with someone you don’t both trust.'],
      ['Call 112 if they’re very drowsy', 'Do the same if they pass out. Lay them on their side and keep talking to them.'],
      ['Tell the staff', 'Ask them to help, and to keep the drink so it can be tested.'],
      ['Get them home, or to hospital', 'With someone they trust. Note the time, the place and what they drank.'],
    ],
    note: 'General information, not medical advice.', source: 'Testing window: UK Home Office', sourceUrl: UK,
    more: 'More first-aid steps in the app',
  },
  faq: {
    h: ['Fair', 'questions'],
    items: [
      ['When can I buy one?', 'Not yet, and we won’t promise a date we can’t keep. People on the waitlist hear first.'],
      ['How accurate is it?', 'We don’t know yet, and we’d rather say so. We’ll publish the numbers when an independent lab has measured them.'],
      ['If it shows nothing, is my drink safe?', 'No. It looks for three drugs, not all of them, and a small amount could be missed. If something feels wrong, trust that and leave the drink.'],
      ['Does the app show people where I am?', 'Not exactly. Other people see a circle about 200 metres wide, placed at random near you. Friends see your exact spot only if you switch that on.'],
      ['I run a club, a festival or a lab. Can we talk?', 'Please. Write to <a href="mailto:safesipss@gmail.com">safesipss@gmail.com</a>. We’re looking for a lab to test with and venues to learn from.'],
    ],
  },
  foot: {
    line: 'Your night stays yours.', made: 'Research from ICHB, Bucharest',
    emergency: 'SafeSips is not an emergency service. In an emergency, call <a href="tel:112">112</a>.',
    disclaimer: 'SafeSips is a screening concept in development. It is not a medical or forensic test, and a negative result can’t rule out every substance or amount.',
    privacy: 'Privacy', terms: 'Terms', app: 'The app', top: 'Back to 21:40',
  },
  legal: {
    updated: 'Last updated: December 2026', back: 'Back to SafeSips',
    privacy: ['Privacy policy', `
<p>This page covers safesips.org. The app at app.safesips.org has its own policy, which you can read inside the app.</p>
<h2>What we collect</h2>
<p>Nothing, unless you join the waitlist. Then we store your email address, your name if you give it, the time you joined and the language of the page you used.</p>
<h2>Why, and on what basis</h2>
<p>To send you a welcome email and news about SafeSips. The basis is your consent, given when you send the form. You can withdraw it at any time.</p>
<h2>Where it goes</h2>
<p>The form sends your details to a Google Apps Script, which saves them in a private Google Sheet and sends the welcome email through Gmail. Google processes this data for us and may do so outside the EU. We don’t sell your details or share them with advertisers.</p>
<h2>How long we keep it</h2>
<p>Until you ask us to remove you, or until the waitlist closes.</p>
<h2>Cookies and tracking</h2>
<p>This site sets no cookies and runs no analytics. The fonts and scripts come from our own site. It’s hosted on GitHub Pages, and GitHub may log IP addresses for security.</p>
<h2>Your rights</h2>
<p>You can ask to see, correct, export or delete your data by writing to <a href="mailto:safesipss@gmail.com">safesipss@gmail.com</a>. You can also complain to the Romanian data protection authority, <a href="https://www.dataprotection.ro/">ANSPDCP</a>.</p>
<h2>Age</h2>
<p>Please join the waitlist only if you’re 16 or older.</p>`],
    terms: ['Terms of use', `
<p>These terms cover safesips.org. The app has its own terms, which you can read inside the app.</p>
<h2>What this site is</h2>
<p>A presentation of a project in development. The pen shown here is a 3D model, not a product you can buy, and nothing here is an offer to sell.</p>
<h2>Not an emergency service</h2>
<p>If you or someone else is in danger, call 112, or your local emergency number.</p>
<h2>Not medical advice</h2>
<p>The safety steps on this site are general information. They don’t replace a doctor, a laboratory test or the police.</p>
<h2>No guarantee about drinks</h2>
<p>SafeSips is a screening concept. No result from it, now or later, should be read as proof that a drink is safe.</p>
<h2>Content</h2>
<p>The SafeSips name, logo, text and visuals belong to the project. Write to us if you’d like to use them.</p>
<h2>Contact</h2>
<p><a href="mailto:safesipss@gmail.com">safesipss@gmail.com</a></p>`],
  },
};

export const ro = {
  lang: 'ro', dir: '/ro', other: { lang: 'en', href: '/', label: 'EN', title: 'English version' },
  title: 'SafeSips: cel mai bun prieten la petrecere',
  desc: 'Un pix care îți verifică băutura pentru trei droguri și îți spune discret dacă ceva nu e în regulă. În dezvoltare la București. Derulează o noapte întreagă alături de el.',
  skip: 'Sari la poveste', skipFilm: 'Sari peste film',
  nav: [['#pen', 'Pixul'], ['#how', 'Cum funcționează'], ['#app', 'Aplicația'], ['#status', 'Ce e real']],
  help: 'Ai nevoie de ajutor?', cta: 'Intră pe listă', menu: 'Meniu', close: 'Închide',
  soundOn: 'Pornește sunetul', soundOff: 'Oprește sunetul', clock: 'Ora din poveste',
  hero: {
    h: ['Cel mai bun prieten', 'la petrecere'],
    p: 'SafeSips e un pix care îți verifică băutura pentru trei droguri și îți spune discret dacă ceva nu e în regulă. Îl construim la București.',
    scroll: 'Derulează ca să înceapă noaptea',
  },
  pen: {
    h: ['Arată ca', 'un pix'],
    p: 'Asta e toată ideea. Negru mat, cu clemă, nimic care să spună „test”. Stă în geantă sau în buzunar și nu întreabă nimeni de el.',
    drag: 'Trage ca să-l rotești',
  },
  open: {
    h: ['Până când', 'îl desfaci'],
    p: 'Corpul se refolosește. Partea care atinge băutura e sigilată și se folosește o singură dată.',
    parts: ['Baterie și Bluetooth', 'Inel luminos', 'Senzor optic', 'Cartuș de unică folosință', 'Vârf de prelevare'],
  },
  glasses: {
    h: ['Într-unul', 's-a pus ceva'],
    p: 'În care?', left: 'În cel din stânga', right: 'În cel din dreapta',
    reveal: 'Nu-ți poți da seama din priviri. Nimeni nu poate.',
    stat: '<strong>336 din 1.041</strong> de oameni au spus, într-un sondaj din Cehia, că li s-a pus ceva în băutură. Am căutat cifra pentru România și n-am găsit-o.',
    source: 'Beat Sexism, 2025. Explorativ, mai ales în Praga.', sourceUrl: CZECH,
  },
  dip: {
    h: ['Scoate. Înmoaie.', 'Află.'],
    p: 'Vârful ia o mostră foarte mică. Pui pixul la loc și te întorci la conversație.',
  },
  channels: {
    h: ['Trei droguri,', 'trei drumuri'],
    p: 'Înăuntru, mostra se împarte în trei canale, câte unul pentru fiecare drog pe care îl căutăm. Citirea o face un senzor, așa că nu trebuie să ghicești culori în lumina din club.',
    names: [['GHB', 'canalul auriu'], ['Ketamină', 'canalul albastru'], ['Rohypnol', 'canalul magenta']],
  },
  signal: {
    h: ['Pixul se aprinde.', 'Telefonul știe.'],
    p: 'Scrie „posibil semnal”, pentru că exact asta e. Destul cât să lași paharul și să-ți chemi oamenii.',
  },
  phone: {
    alt: 'Machetă a aplicației SafeSips', now: 'acum',
    title: 'Posibil semnal', body: 'Lasă băutura asta. Le spunem oamenilor tăi?',
    btn: 'Spune-le Anei și Miei', sent: 'Ana și Mia știu',
    ana: 'Sunt la bar, vin la tine', mia: 'Ți-am luat haina. Două minute',
    map: 'Cercul tău', mapNote: 'Ceilalți văd 200 m. Niciodată locul exact.', near: 'Ajutor în apropiere', police: 'Poliție', pharm: 'Farmacie non-stop',
    mock: 'Ecran-concept. Alertele de la pix nu există încă.', mock2: 'Ilustrație după aplicația reală.',
  },
  app: {
    h: ['Aplicația', 'există deja'],
    p: 'Nu trebuie să aștepți pixul. De azi poți să-ți arăți zona aproximativă, să-ți pui check-in-uri care îți anunță contactele dacă ratezi unul și să găsești ajutor în apropiere.',
    btn: 'Deschide aplicația',
  },
  dawn: {
    h: ['Toată lumea', 'a ajuns acasă'],
    p: 'Siguranța nu ar trebui să fie un privilegiu. Ar trebui să încapă în buzunar.',
  },
  form: {
    h: 'Pune-l în buzunar',
    p: 'Lasă-ne emailul și îți scriem când avem progres real.',
    name: 'Nume (opțional)', email: 'Email', submit: 'Intră pe listă', sending: 'Se trimite…',
    fine: 'Doar pentru noutăți SafeSips. Răspunde la orice email ca să te scoatem.', privacy: 'Confidențialitate',
    bad: 'Emailul nu pare corect. Verifică-l și încearcă din nou.',
    ok: 'Ești pe listă. Ți-am trimis un email de bun venit.', okSlow: 'Ești pe listă. Emailul de bun venit poate întârzia puțin.',
    dup: 'Ești deja pe listă. Mulțumim!',
    fail: 'Nu a mers. Încearcă din nou sau scrie-ne la safesipss@gmail.com.',
    offline: 'Nu am putut ajunge la listă. Verifică conexiunea și încearcă din nou.',
  },
  status: {
    h: ['Ce e real', 'acum'],
    p: 'Pixul pe care tocmai l-ai văzut e un model 3D. Uite unde a ajuns proiectul de fapt.',
    rows: [
      ['Aplicația', 'Funcționează', 'Zonă aproximativă, check-in-uri, raportări, ajutor în apropiere și pași de prim ajutor. Gratuit, în browser.'],
      ['Chimia', 'În cercetare', 'Mostrele curate de laborator sunt partea ușoară. Băuturile reale au zahăr, acid, bule și culoare, iar testul trebuie să le facă față.'],
      ['Pixul', 'Încă neconstruit', 'Designul e stabilit. Primul prototip funcțional vine după ce chimia rezistă în băuturi reale.'],
      ['Acuratețea', 'Încă nemăsurată', 'Publicăm cifre după ce le testează un laborator independent, inclusiv alarmele false.'],
    ],
    limitH: 'Ce nu va face niciodată',
    limits: [
      'Nu-ți va spune că o băutură e sigură. Niciun test rapid nu prinde orice drog, în orice doză.',
      'Nu înlocuiește medicul, laboratorul sau poliția.',
      'Nu face din prevenție datoria ta. Vinovat e cel care pune ceva în pahar, întotdeauna.',
    ],
  },
  tonight: {
    h: ['Dacă se întâmplă', 'în seara asta'],
    p: 'Pentru pașii ăștia nu-ți trebuie nici pix, nici aplicație.',
    call: 'Sună la 112', callNote: 'Gratuit, oriunde în UE',
    tabs: ['Mi se întâmplă mie', 'E vorba de cineva'],
    me: [
      ['Spune-i cuiva chiar acum', 'Unui prieten, barmanului, cuiva de la pază. „Cred că mi s-a pus ceva în băutură.”'],
      ['Stai lângă oameni și lumină', 'Nu ieși de unul singur și nu pleca cu cineva în care nu ai încredere deplină.'],
      ['Sună la 112 dacă te simți mai rău', 'Dacă nu poți sta treaz, nu te poți mișca bine sau respiri greu, nu aștepta.'],
      ['Cere repede un test', 'Unele droguri ies din corp în mai puțin de 12 ore. Păstrează băutura dacă poți.'],
    ],
    friend: [
      ['Rămâi acolo', 'Nici măcar un minut fără cineva alături. Nu pleacă nimeni cu o persoană în care nu aveți amândoi încredere.'],
      ['Sună la 112 la somnolență puternică', 'La fel și dacă își pierde cunoștința. Întoarce persoana pe o parte și vorbește-i continuu.'],
      ['Anunță personalul', 'Cere-le ajutorul și roagă-i să păstreze băutura, ca să poată fi testată.'],
      ['Drumul spre casă sau spital', 'Doar cu cineva de încredere. Notează ora, locul și ce s-a băut.'],
    ],
    note: 'Informații generale, nu sfat medical.', source: 'Intervalul de testare: UK Home Office', sourceUrl: UK,
    more: 'Mai mulți pași de prim ajutor în aplicație',
  },
  faq: {
    h: ['Întrebări', 'corecte'],
    items: [
      ['Când pot cumpăra unul?', 'Încă nu, și nu promitem o dată pe care n-o putem respecta. Cei de pe listă află primii.'],
      ['Cât de precis e?', 'Nu știm încă și preferăm să spunem asta. Publicăm cifrele când le măsoară un laborator independent.'],
      ['Dacă nu arată nimic, băutura e sigură?', 'Nu. Caută trei droguri, nu pe toate, iar o cantitate mică poate scăpa. Dacă ceva ți se pare în neregulă, ai încredere în tine și lasă băutura.'],
      ['Aplicația le arată altora unde sunt?', 'Nu exact. Ceilalți văd un cerc de aproximativ 200 de metri, pus la întâmplare lângă tine. Prietenii văd locul exact doar dacă pornești tu asta.'],
      ['Am un club, un festival sau un laborator. Vorbim?', 'Te rugăm. Scrie-ne la <a href="mailto:safesipss@gmail.com">safesipss@gmail.com</a>. Căutăm un laborator cu care să testăm și localuri de la care să învățăm.'],
    ],
  },
  foot: {
    line: 'Noaptea ta rămâne a ta.', made: 'Cercetare de la ICHB, București',
    emergency: 'SafeSips nu este un serviciu de urgență. În caz de urgență, sună la <a href="tel:112">112</a>.',
    disclaimer: 'SafeSips e un concept de screening în dezvoltare. Nu e un test medical sau criminalistic, iar un rezultat negativ nu poate exclude orice substanță sau cantitate.',
    privacy: 'Confidențialitate', terms: 'Termeni', app: 'Aplicația', top: 'Înapoi la 21:40',
  },
  legal: {
    updated: 'Ultima actualizare: decembrie 2026', back: 'Înapoi la SafeSips',
    privacy: ['Politica de confidențialitate', `
<p>Pagina asta se referă la safesips.org. Aplicația de la app.safesips.org are propria politică, pe care o poți citi în aplicație.</p>
<h2>Ce colectăm</h2>
<p>Nimic, dacă nu te înscrii pe listă. Dacă te înscrii, păstrăm adresa de email, numele (dacă îl scrii), momentul înscrierii și limba paginii.</p>
<h2>De ce și pe ce bază</h2>
<p>Ca să-ți trimitem un email de bun venit și noutăți despre SafeSips. Temeiul este consimțământul tău, dat când trimiți formularul. Îl poți retrage oricând.</p>
<h2>Unde ajung datele</h2>
<p>Formularul trimite datele către un Google Apps Script, care le salvează într-un Google Sheet privat și trimite emailul prin Gmail. Google prelucrează datele pentru noi, posibil și în afara UE. Nu vindem datele și nu le dăm companiilor de publicitate.</p>
<h2>Cât le păstrăm</h2>
<p>Până ne ceri să te scoatem sau până se închide lista.</p>
<h2>Cookie-uri și urmărire</h2>
<p>Site-ul nu folosește cookie-uri și nu are statistici de trafic. Fonturile și scripturile vin de pe site-ul nostru. Găzduirea e pe GitHub Pages, iar GitHub poate înregistra adrese IP din motive de securitate.</p>
<h2>Drepturile tale</h2>
<p>Poți cere să-ți vezi, corectezi, exporți sau ștergi datele la <a href="mailto:safesipss@gmail.com">safesipss@gmail.com</a>. Poți depune și o plângere la <a href="https://www.dataprotection.ro/">ANSPDCP</a>.</p>
<h2>Vârsta</h2>
<p>Te rugăm să te înscrii doar dacă ai cel puțin 16 ani.</p>`],
    terms: ['Termeni de utilizare', `
<p>Termenii se referă la safesips.org. Aplicația are propriii termeni, pe care îi poți citi în aplicație.</p>
<h2>Ce este site-ul</h2>
<p>Prezentarea unui proiect în dezvoltare. Pixul de aici este un model 3D, nu un produs pe care îl poți cumpăra, și nimic de pe site nu este o ofertă de vânzare.</p>
<h2>Nu este un serviciu de urgență</h2>
<p>Dacă tu sau altcineva sunteți în pericol, sună la 112 sau la numărul local de urgență.</p>
<h2>Nu este sfat medical</h2>
<p>Pașii de siguranță de pe site sunt informații generale. Nu înlocuiesc medicul, testul de laborator sau poliția.</p>
<h2>Nicio garanție despre băuturi</h2>
<p>SafeSips este un concept de screening. Niciun rezultat, acum sau în viitor, nu trebuie citit ca dovadă că o băutură este sigură.</p>
<h2>Conținut</h2>
<p>Numele, logo-ul, textele și imaginile SafeSips aparțin proiectului. Scrie-ne dacă vrei să le folosești.</p>
<h2>Contact</h2>
<p><a href="mailto:safesipss@gmail.com">safesipss@gmail.com</a></p>`],
  },
};
