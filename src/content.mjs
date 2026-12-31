// Every word on the site, English and Romanian. Keep both in step.
//
// Rules for claims:
//  - The pen isn't built. No accuracy, speed or detection figures until an independent lab has measured them.
//  - It gives a "possible signal". It never says a drink is safe and never says which drug it found.
//  - It’s being designed for ketamine, MDMA and Rohypnol-type drugs. GHB is still open.
//  - What isn’t ready yet is said near the end: the status list, the questions and the footer. Don’t repeat it in between, and don’t remove it there.
//  - Keep it short. How the chemistry works doesn’t belong here; what it means for the reader does.
const HSE = 'https://www.hse.ie/conditions/spiking/';
const UK = 'https://www.gov.uk/guidance/spiking-advice-and-support';
const MAIL = '<a href="mailto:safesipss@gmail.com">safesipss@gmail.com</a>';

export const en = {
  lang: 'en',
  href: '/',
  legalDir: '',
  locale: 'en_GB',
  other: { lang: 'ro', href: '/ro/', short: 'RO', name: 'Română' },
  title: 'SafeSips | A pen to check your drink',
  desc: 'SafeSips is a pen we’re developing to check drinks for signs of spiking. Our free safety app is out now. Made by high-school students in Bucharest.',
  skip: 'Skip to content',
  menu: 'Menu',
  close: 'Close',
  nav: [['#pen', 'The pen'], ['#app', 'The app'], ['#faq', 'Questions']],
  help: 'Help tonight',
  join: 'Join the waitlist',
  hero: {
    h: ['A pen to check', 'your drink'],
    p: 'SafeSips is for anyone who goes out. Dip it in your drink, and a light and your phone warn you if something looks off.',
    more: 'Why we’re making it',
  },
  guess: {
    h: ['Could you spot', 'a spiked drink?'],
    q: 'One of these was spiked. Which one?',
    opts: ['Left', 'Middle', 'Right'],
    a: [['It was the', 'left one'], ['It was the', 'middle one'], ['It was the', 'right one']],
    p: 'You had no way of knowing. Drugs used in spiking often have no taste, smell or colour.',
    // from the second try on
    p2: 'Not this time either. They all look the same, and that’s the problem.',
    // one try in a hundred
    win: ['Wait, you', 'got it right'],
    pw: 'Pure luck: you had a 1% chance. The rest of the time, the game makes sure you’re wrong, because in real life you often can’t tell by looking.',
    was: 'This one',
    pick: 'Your pick',
    again: 'Try again',
    src: 'Source: HSE Ireland',
    url: HSE,
  },
  pen: {
    h: ['Looks like', 'a normal pen'],
    p: 'The design is slim and matte black. Keep it in a pocket or bag, and use it when you’re not sure about a drink.',
    points: [
      ['You don’t have to explain it', 'It looks like a pen, so nobody needs to know what it’s for.'],
      ['No colour chart', 'A light and your phone tell you if something looks off.'],
      ['For you or a friend', 'Use it when either of you isn’t sure about a drink.'],
    ],
    alt: 'Render of the SafeSips pen: matte black, with a clip, a metal tip and a small red light.',
  },
  phone: {
    h: ['It warns you', 'on your phone'],
    p: 'You get an alert on your phone, with a button to message your friends. If you don’t get one, that doesn’t prove the drink is safe.',
    now: 'now',
    t: 'Possible signal',
    b: 'Don’t drink any more of this one.',
    btn: 'Message my friends',
    sent: 'Message sent',
    chat: [['Ana', 'coming now, stay there'], ['Mia', 'I’ve got your jacket']],
  },
  app: {
    h: ['The app is free', 'and out now'],
    p: 'You don’t need the pen. It opens in your browser, so you can use it on your next night out.',
    list: [
      ['Share roughly where you are', 'People see a circle about 200 m wide instead of your exact spot.'],
      ['Set a check-in', 'If you don’t answer in time, your emergency contacts get an alert.'],
      ['Find help nearby', 'Police, hospitals and places that are open 24/7.'],
    ],
    btn: 'Open the app',
    alt: ['The app’s map. A yellow circle covers a few streets around a blue dot.', 'A check-in in the app. It asks “What’s my dog’s name?” and shows the time left to answer.', 'The app’s help nearby screen, with a button to call 112 and the closest hospital.'],
    note: 'Screens from the real app, with made-up people. Map:',
  },
  tonight: {
    h: ['What to do if', 'a drink is spiked'],
    p: 'You don’t need the pen or the app for any of this.',
    call: 'Call 112',
    callT: 'If someone passes out, can’t stay awake or struggles to breathe. It’s free across the EU.',
    who: ['It’s me', 'It’s a friend'],
    whoL: 'Who needs help?',
    me: [
      ['Tell someone you trust', 'Right now. Say “I think my drink was spiked” and ask them to stay with you.'],
      ['Tell the staff', 'Bar or security. They can call for help and find you a calm place.'],
      ['Don’t leave alone', 'And not with someone you just met.'],
      ['Ask for a test quickly', 'Some drugs leave the body in under 12 hours. Tell the doctors what you suspect.'],
    ],
    friend: [
      ['Stay with them', 'Not even a minute alone. They can get worse fast.'],
      ['Tell the staff', 'They can call for help and find a calm place.'],
      ['Take them home, or to hospital', 'Go with them. If they get worse, call 112.'],
      ['Help them get tested quickly', 'Some drugs leave the body in under 12 hours. Tell the doctors what you suspect.'],
    ],
    fault: 'It’s never the fault of the person who was spiked.',
    src: 'Based on advice from',
    and: 'and',
    note: 'General information, not medical advice.',
    uk: UK,
    hse: HSE,
  },
  status: {
    h: ['What’s ready', 'and what isn’t'],
    p: 'The app works today. The pen is still in development, and we won’t guess a release date.',
    rows: [['SafeSips app', 'Live'], ['Pen design', 'Done'], ['Drug sensor', 'In research'], ['Pen you can buy', 'Not yet']],
  },
  faq: {
    h: 'Questions',
    items: [
      [
        'When can I buy it?',
        'Not yet, and we don’t have a date. We need a working pen first. Join the waitlist and we’ll email you when there’s news.',
      ],
      [
        'What will it cost?',
        'We don’t know yet. It’s too early to give a price we could stick to. Joining the waitlist is free, and you’re not agreeing to buy anything.',
      ],
      [
        'What will it pick up?',
        'It’s being designed for ketamine, MDMA and Rohypnol-type drugs. It doesn’t cover GHB, because we haven’t solved that yet. We don’t have any accuracy results so far.',
      ],
      [
        'If it shows nothing, is the drink fine?',
        'Not necessarily. It could miss something, and no result can prove a drink is safe. If a drink seems wrong to you, leave it, whatever the pen says.',
      ],
      [
        'Who’s behind this?',
        'We’re high-school students in Bucharest, Romania. We made the app that’s live now, and we’re working on the pen.',
      ],
      [
        'Can I help or partner with you?',
        `Yes. If you work in a lab, a venue, a university or a festival, or you just have feedback, write to us at ${MAIL}.`,
      ],
    ],
  },
  joinS: {
    h: ['Get an email', 'when it’s ready'],
    p: 'Join the waitlist for news about the pen. It’s free, and you don’t have to buy anything.',
    btn: 'Join the waitlist',
    busy: 'Adding you…',
    fine: 'We’ll only send SafeSips news. Reply to any email to be removed.',
    ok: 'You’re on the list',
    okT: 'We’ve sent you a welcome email. Check spam if you can’t find it.',
    dup: 'You’re already on the list.',
    bad: 'That email doesn’t look right. Check it and try again.',
    fail: 'That didn’t work. Try again, or write to safesipss@gmail.com.',
    email: 'Email',
    name: 'Name (optional)',
    priv: 'Privacy',
  },
  foot: {
    line: 'Have a good night out.',
    by: 'Made by high-school students in Bucharest, Romania',
    dis: 'SafeSips is a project in development, not a medical or forensic test. It can’t confirm that a drink is safe. In an emergency, call <a href="tel:112">112</a>.',
    privacy: 'Privacy',
    terms: 'Terms',
    app: 'The app',
  },
  nf: { t: 'Page not found', h: ['This page', 'doesn’t exist'], p: 'The link may be old or mistyped.', b: 'Go to the homepage' },
  legal: {
    upd: 'Last updated: 31 December 2026', back: 'Back to SafeSips',
    privacy: ['Privacy', `
<p>This page covers safesips.org. The app at app.safesips.org has its own policy, inside the app.</p>
<h2>What we collect</h2><p>Nothing, unless you join the waiting list. Then we store your email, your name if you give it, the time you joined and which language version you used.</p>
<h2>Why</h2><p>To send you a welcome email and news about SafeSips. We rely on your consent, which you give by sending the form. You can withdraw it at any time.</p>
<h2>Where it goes</h2><p>The form sends your details to a Google Apps Script, which saves them in a private Google Sheet and sends the email through Gmail. Google may process them outside the EU. We don’t sell your details or share them with advertisers.</p>
<h2>How long we keep it</h2><p>Until you ask us to remove you, or until we close the list.</p>
<h2>Cookies</h2><p>None. There’s no analytics either. The fonts and scripts come from this site. It’s hosted on GitHub Pages, and GitHub may log IP addresses for security.</p>
<h2>Your rights</h2><p>You can ask to see, correct, export or delete your data at ${MAIL}. You can also complain to the Romanian data protection authority, <a href="https://www.dataprotection.ro/">ANSPDCP</a>.</p>
<h2>Age</h2><p>Please join the list only if you’re 16 or older.</p>`],
    terms: ['Terms', `
<p>These terms cover safesips.org. The app has its own terms, inside the app.</p>
<h2>What this site is</h2><p>It presents a project in development. The pen you see is a 3D model, not a product, and nothing here is an offer to sell.</p>
<h2>Not an emergency service</h2><p>If you or someone else is in danger, call 112 or your local emergency number.</p>
<h2>Not medical advice</h2><p>The safety steps are general information. They don’t replace a doctor, a laboratory test or the police.</p>
<h2>No guarantee about drinks</h2><p>No result from SafeSips, now or later, proves that a drink is safe.</p>
<h2>Content</h2><p>The SafeSips name, logo, text and visuals belong to the project. Write to us if you’d like to use them.</p>
<h2>Contact</h2><p>${MAIL}</p>`],
  },
};

export const ro = {
  lang: 'ro',
  href: '/ro/',
  legalDir: '/ro',
  locale: 'ro_RO',
  other: { lang: 'en', href: '/', short: 'EN', name: 'English' },
  title: 'SafeSips | Un pix care-ți verifică băutura',
  desc: 'SafeSips e un pix la care lucrăm, făcut să verifice dacă ți s-a pus ceva în băutură. Aplicația e deja disponibilă, gratuit. Făcut de liceeni din București.',
  skip: 'Sari la conținut',
  menu: 'Meniu',
  close: 'Închide',
  nav: [['#pen', 'Pixul'], ['#app', 'Aplicația'], ['#faq', 'Întrebări']],
  help: 'Ajutor acum',
  join: 'Intră pe listă',
  hero: {
    h: ['Un pix care-ți', 'verifică băutura'],
    p: 'SafeSips e pentru oricine iese în oraș. Îl bagi în pahar, iar dacă ceva pare în neregulă, te anunță printr-o lumină și pe telefon.',
    more: 'De ce îl facem',
  },
  guess: {
    h: ['Ai observa ceva', 'în băutura ta?'],
    q: 'Într-unul dintre ele s-a pus ceva. În care?',
    opts: ['Stânga', 'Mijloc', 'Dreapta'],
    a: [['Era în cel', 'din stânga'], ['Era în cel', 'din mijloc'], ['Era în cel', 'din dreapta']],
    p: 'N-aveai cum să știi. De multe ori, drogurile puse în băuturi nu au gust, miros sau culoare.',
    p2: 'Nici de data asta. Arată toate la fel, și fix asta e problema.',
    win: ['Stai, chiar', 'l-ai nimerit'],
    pw: 'Noroc chior: aveai 1% șanse. În rest, jocul e făcut să greșești mereu, fiindcă și în realitate de multe ori n-ai cum să-ți dai seama din priviri.',
    was: 'Ăsta era',
    pick: 'Ai ales',
    again: 'Mai încerci?',
    src: 'Sursa: HSE Irlanda',
    url: HSE,
  },
  pen: {
    h: ['Arată ca un', 'pix obișnuit'],
    p: 'Designul e subțire și negru mat. Îl ții în buzunar sau în geantă și îl folosești când ai dubii despre o băutură.',
    points: [
      ['Nu trebuie să dai explicații', 'Arată ca un pix, deci nu trebuie să știe nimeni la ce folosește.'],
      ['Fără culori de comparat', 'O lumină și telefonul îți spun dacă ceva pare în neregulă.'],
      ['Pentru tine sau prieteni', 'Îl folosești când cineva din grup are dubii despre o băutură.'],
    ],
    alt: 'Randare a pixului SafeSips: negru mat, cu clemă, vârf metalic și o luminiță roșie.',
  },
  phone: {
    h: ['Te anunță', 'pe telefon'],
    p: 'Primești o alertă pe telefon, cu un buton prin care le scrii prietenilor. Dacă nu primești nimic, nu înseamnă că băutura e sigură.',
    now: 'acum',
    t: 'Posibil semnal',
    b: 'Nu mai bea din paharul ăsta.',
    btn: 'Scrie-le prietenilor',
    sent: 'Mesaj trimis',
    chat: [['Ana', 'vin acum, stai acolo'], ['Mia', 'ți-am luat eu geaca']],
  },
  app: {
    h: ['Aplicația merge', 'și e gratuită'],
    p: 'Nu ai nevoie de pix. Se deschide în browser, deci o poți folosi data viitoare când ieși.',
    list: [
      ['Arăți cam pe unde ești', 'Ceilalți văd un cerc lat de vreo 200 m, nu locul exact.'],
      ['Setezi un check-in', 'Dacă nu răspunzi la timp, contactele tale de urgență primesc o alertă.'],
      ['Găsești ajutor aproape', 'Poliție, spitale și locuri deschise non-stop.'],
    ],
    btn: 'Deschide aplicația',
    alt: ['Harta din aplicație. Un cerc galben acoperă câteva străzi din jurul unui punct albastru.', 'Un check-in în aplicație. Te întreabă cum îl cheamă pe câinele tău și îți arată cât timp mai ai de răspuns.', 'Ecranul cu ajutor aproape: un buton de sunat la 112 și cel mai apropiat spital.'],
    note: 'Capturi din aplicația reală, cu persoane inventate. Aplicația e în engleză. Hartă:',
  },
  tonight: {
    h: ['Ți s-a pus ceva', 'în băutură?'],
    p: 'Pentru pașii ăștia nu ai nevoie nici de pix, nici de aplicație.',
    call: 'Sună la 112',
    callT: 'Dacă cineva leșină, nu poate sta treaz sau respiră greu. E gratuit în toată UE.',
    who: ['Eu', 'Altcineva'],
    whoL: 'Cine are nevoie de ajutor?',
    me: [
      ['Spune-i cuiva de încredere', 'Chiar acum. „Cred că mi s-a pus ceva în băutură.” Roagă persoana să stea cu tine.'],
      ['Spune-le celor de la bar', 'Sau pazei. Pot chema ajutor și îți pot găsi un loc liniștit.'],
      ['Nu pleca fără cineva de încredere', 'Și nici cu cineva abia cunoscut.'],
      ['Cere repede un test', 'Unele droguri ies din corp în mai puțin de 12 ore. Spune-le medicilor ce bănuiești.'],
    ],
    friend: [
      ['Stai acolo', 'Nici măcar un minut fără cineva alături. Starea se poate agrava repede.'],
      ['Spune-le celor de la bar', 'Pot chema ajutor și pot găsi un loc liniștit.'],
      ['Mergeți împreună acasă sau la spital', 'Dacă starea se agravează, sună la 112.'],
      ['Cereți repede un test', 'Unele droguri ies din corp în mai puțin de 12 ore. Spuneți-le medicilor ce bănuiți.'],
    ],
    fault: 'Nu e niciodată vina celui căruia i s-a pus ceva în băutură.',
    src: 'După sfaturile de la',
    and: 'și',
    note: 'Informații generale, nu sfat medical.',
    uk: UK,
    hse: HSE,
  },
  status: {
    h: ['Ce e gata', 'și ce nu e'],
    p: 'Aplicația merge deja. Pixul e încă în dezvoltare și nu vrem să promitem o dată la întâmplare.',
    rows: [
      ['Aplicația SafeSips', 'Disponibilă'],
      ['Designul pixului', 'Gata'],
      ['Senzorul', 'În cercetare'],
      ['Pixul în vânzare', 'Încă nu'],
    ],
  },
  faq: {
    h: 'Întrebări',
    items: [
      [
        'Când îl pot cumpăra?',
        'Încă nu se poate și nu avem o dată. Mai întâi ne trebuie un pix care funcționează. Dacă intri pe listă, îți scriem când avem noutăți.',
      ],
      [
        'Cât o să coste?',
        'Nu știm încă. E prea devreme să dăm un preț de care să ne putem ține. Înscrierea pe listă e gratuită și nu te obligă să cumperi nimic.',
      ],
      [
        'Ce o să detecteze?',
        'Îl gândim pentru ketamină, MDMA și droguri de tip Rohypnol. GHB nu e inclus, pentru că încă nu am găsit o soluție. Deocamdată nu avem rezultate despre cât de precis e.',
      ],
      [
        'Dacă nu arată nimic, băutura e ok?',
        'Nu neapărat. Îi poate scăpa ceva și niciun rezultat nu dovedește că o băutură e sigură. Dacă ți se pare ceva ciudat, las-o, orice ar arăta pixul.',
      ],
      ['Cine face SafeSips?', 'Suntem liceeni din București. Noi am făcut aplicația care merge deja, iar acum lucrăm la pix.'],
      [
        'Pot să ajut sau să colaborez cu voi?',
        `Da. Dacă lucrezi într-un laborator, un club, o universitate sau la un festival, ori vrei doar să ne spui o părere, scrie-ne la ${MAIL}.`,
      ],
    ],
  },
  joinS: {
    h: ['Îți scriem când', 'e gata pixul'],
    p: 'Intră pe lista de așteptare ca să primești noutăți despre pix. E gratuit și nu te obligă să cumperi nimic.',
    btn: 'Intră pe listă',
    busy: 'Te adăugăm…',
    fine: 'Trimitem doar noutăți SafeSips. Răspunde la orice email și te scoatem de pe listă.',
    ok: 'Ești pe listă',
    okT: 'Ți-am trimis un email de bun venit. Dacă nu-l găsești, caută în spam.',
    dup: 'Ești deja pe listă.',
    bad: 'Adresa de email nu pare corectă. Verific-o și încearcă din nou.',
    fail: 'N-a mers. Încearcă din nou sau scrie-ne la safesipss@gmail.com.',
    email: 'Email',
    name: 'Nume (opțional)',
    priv: 'Confidențialitate',
  },
  foot: {
    line: 'Să ai o seară faină.',
    by: 'Făcut de liceeni din București, România',
    dis: 'SafeSips e un proiect în dezvoltare, nu un test medical sau criminalistic. Nu poate confirma că o băutură e sigură. În caz de urgență, sună la <a href="tel:112">112</a>.',
    privacy: 'Confidențialitate',
    terms: 'Termeni',
    app: 'Aplicația',
  },
  legal: {
    upd: 'Ultima actualizare: 31 decembrie 2026', back: 'Înapoi la SafeSips',
    privacy: ['Confidențialitate', `
<p>Pagina asta e despre safesips.org. Aplicația de la app.safesips.org are propria politică, în aplicație.</p>
<h2>Ce colectăm</h2><p>Nimic, dacă nu intri pe lista de așteptare. Dacă intri, păstrăm emailul, numele (dacă îl scrii), momentul înscrierii și limba în care ai folosit site-ul.</p>
<h2>De ce</h2><p>Ca să-ți trimitem un email de bun venit și noutăți despre SafeSips. Ne bazăm pe consimțământul tău, pe care îl dai când trimiți formularul. Îl poți retrage oricând.</p>
<h2>Unde ajung datele</h2><p>Formularul le trimite către un Google Apps Script, care le salvează într-un Google Sheet privat și trimite emailul prin Gmail. Google le poate prelucra și în afara UE. Nu le vindem și nu le dăm firmelor de publicitate.</p>
<h2>Cât le păstrăm</h2><p>Până ne ceri să te scoatem sau până închidem lista.</p>
<h2>Cookie-uri</h2><p>Niciunul. Nu avem nici statistici de trafic. Fonturile și scripturile vin de pe acest site. Găzduirea e pe GitHub Pages, iar GitHub poate înregistra adrese IP din motive de securitate.</p>
<h2>Drepturile tale</h2><p>Poți cere să-ți vezi, corectezi, exporți sau ștergi datele la ${MAIL}. Poți depune și plângere la <a href="https://www.dataprotection.ro/">ANSPDCP</a>.</p>
<h2>Vârsta</h2><p>Te rugăm să intri pe listă doar dacă ai cel puțin 16 ani.</p>`],
    terms: ['Termeni', `
<p>Termenii ăștia sunt pentru safesips.org. Aplicația are propriii termeni, în aplicație.</p>
<h2>Ce e site-ul</h2><p>Prezintă un proiect în dezvoltare. Pixul pe care îl vezi e un model 3D, nu un produs, și nimic de aici nu e o ofertă de vânzare.</p>
<h2>Nu e un serviciu de urgență</h2><p>Dacă tu sau altcineva sunteți în pericol, sună la 112 sau la numărul local de urgență.</p>
<h2>Nu e sfat medical</h2><p>Pașii de siguranță sunt informații generale. Nu înlocuiesc medicul, testul de laborator sau poliția.</p>
<h2>Nicio garanție despre băuturi</h2><p>Niciun rezultat SafeSips, acum sau mai târziu, nu dovedește că o băutură e sigură.</p>
<h2>Conținut</h2><p>Numele, logo-ul, textele și imaginile SafeSips aparțin proiectului. Scrie-ne dacă vrei să le folosești.</p>
<h2>Contact</h2><p>${MAIL}</p>`],
  },
};
