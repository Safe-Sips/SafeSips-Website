// Every word on the site, English and Romanian. Keep both in step.
//
// Rules for claims:
//  - The pen isn't built. No accuracy, speed or detection figures until an independent lab has measured them.
//  - It gives a "possible signal". It never says a drink is safe and never names a drug.
//  - The current design has two chambers: one for ketamine/MDMA-type drugs, one for Rohypnol-type drugs. GHB is still open.
const HSE = 'https://www.hse.ie/conditions/spiking/';
const UK = 'https://www.gov.uk/guidance/spiking-advice-and-support';
const MAIL = '<a href="mailto:safesipss@gmail.com">safesipss@gmail.com</a>';

export const en = {
  lang: 'en', href: '/', legalDir: '', locale: 'en_GB',
  other: { lang: 'ro', href: '/ro/', short: 'RO', name: 'Română' },
  title: 'SafeSips: a pen that checks your drink',
  desc: 'Dip it in your drink. It looks for signs of spiking and tells your phone. Built by high-schoolers in Bucharest, and honest about what works so far.',
  skip: 'Skip to content', menu: 'Menu', close: 'Close', home: 'SafeSips, back to the top',
  nav: [['#pen', 'The pen'], ['#reading', 'The reading'], ['#app', 'The app'], ['#tab', 'What’s real']],
  help: 'Need help now?', join: 'Get in line', soundOn: 'Turn sound on', soundOff: 'Turn sound off',
  hero: {
    h: ['Your best', 'party friend'],
    p: 'A pen you dip in your drink. It looks for signs of spiking and tells your phone. We’re high-schoolers in Bucharest, and we’re building it now.',
    more: 'Follow the line',
    pick: 'What are you drinking?',
    drinks: { juice: 'Juice', cola: 'Cola', wine: 'Wine', beer: 'Beer', water: 'Water' },
  },
  guess: {
    h: ['One of these', 'was spiked'], q: 'Which one?', opts: ['Left', 'Middle', 'Right'],
    a: ['You can’t', 'tell'],
    p: 'Nobody can. It’s the same glass three times. Drugs used for spiking often have no taste, no smell and no colour.',
    src: 'Source: HSE Ireland', url: HSE,
  },
  pen: {
    h1: ['Looks like', 'a pen'], p1: 'Matte black, with a clip. It lives in your bag or your pocket, and nobody asks about it.',
    h2: ['Acts like', 'a friend'], p2: 'Not sure about a glass? Dip the tip. A thin ring of light tells you it’s checking.',
  },
  inside: {
    h: ['One drop', 'two rooms'],
    steps: [
      ['In at the tip', 'A drop goes in and splits in two. The halves never meet again, because what one needs would ruin the other.'],
      ['Room one takes out the acid', 'Almost every drink is acidic, and acid hides drugs like ketamine and MDMA from the sensor.'],
      ['Room two takes out the oxygen', 'Oxygen from the air drowns out drugs like Rohypnol. This room uses it up first.'],
      ['Then the pen listens', 'It runs a tiny voltage through both rooms and measures the current that comes back.'],
    ],
    note: 'This is the design. The channels are calculated, not made yet.',
  },
  reading: {
    h: ['It draws you', 'a line'],
    p: 'No colours to guess in club light. The pen turns the current into a line and reads it for you.',
    flat: 'Flat', bump: 'Bump', label: 'Try both readings',
    flatT: 'It didn’t notice anything. That’s not a promise: it can miss things. If a drink feels wrong, leave it.',
    bumpT: 'Something in there reacts. The pen can’t name it, and it doesn’t need to. Put the glass down.',
    hard: 'The hard part',
    hardT: 'Even clean drinks draw different lines. Change yours and watch. Teaching the pen what “normal” looks like is what we’re working on.',
    alt: 'Illustration of a reading: a line that stays flat, or rises into a bump.',
    ill: 'Illustration, not measured data.',
  },
  phone: {
    h: ['Your phone', 'knows first'],
    p: 'It says “possible signal”. Never “safe”, never “spiked”. One tap tells the people you came with.',
    now: 'now', t: 'Possible signal', b: 'Put this drink down.', btn: 'Tell my friends', sent: 'Your friends know',
    chat: [['Ana', 'omw, stay by the bar'], ['Mia', 'got your jacket, 2 min']],
    note: 'Concept. The pen doesn’t talk to the app yet.',
  },
  app: {
    h: ['The app is', 'already out'],
    p: 'You don’t have to wait for the pen. It’s free and runs in your browser.',
    list: [
      ['A blurred location', 'Others see a circle about 200 m wide, never your exact spot.'],
      ['Check-ins', 'Don’t answer in time, and your emergency contacts get an alert.'],
      ['Help near you', 'Police, hospitals and places open 24/7.'],
    ],
    btn: 'Open the app', you: 'you’re somewhere in here', map: 'Illustrated map with a circle around an approximate location.',
  },
  tonight: {
    h: ['If it happens', 'tonight'],
    p: 'You don’t need a pen or an app for this.',
    call: 'Call 112', callT: 'If someone passes out, can’t stay awake or struggles to breathe. It’s free across the EU.',
    who: ['It’s me', 'It’s a friend'], whoL: 'Who needs help?',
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
    src: 'Based on advice from', and: 'and', note: 'General information, not medical advice.', uk: UK, hse: HSE,
  },
  tab: {
    h: ['The honest', 'tab'], p: 'What’s ready, what isn’t, and what we’ll never put on the bill.',
    head: 'SafeSips, Bucharest', table: 'Table 1, still open', item: 'Item', state: 'Status',
    rows: [
      ['Safety app', 'Live'],
      ['Pen design', 'Done'],
      ['Chemistry', 'In research'],
      ['Tiny channels', 'Calculated, not made'],
      ['Working pen', 'Not yet'],
      ['Accuracy figures', 'Not measured'],
      ['“Your drink is safe”', 'Never'],
    ],
    total: 'Total', totalT: 'Lots left to do', thanks: 'Thanks for waiting',
    faqH: 'Fair questions',
    faq: [
      ['When can I buy one?', 'Not yet. We won’t give a date until we have a pen that works. People in line find out first.'],
      ['How accurate is it?', 'We don’t know yet. We’ll publish the numbers once an independent lab has measured them, false alarms included.'],
      ['Does it find every drug?', 'No. The two rooms are designed for two families: ketamine and MDMA in one, Rohypnol-type drugs in the other. GHB is still an open problem for us.'],
      ['So a flat line means it’s safe?', 'No. No quick test can promise that. If something feels off, trust yourself and leave the drink.'],
      ['Isn’t this putting it on the victim?', 'Spiking is a crime, and the blame belongs to whoever does it. The pen is for anyone who wants it, and nobody should feel they need one.'],
      ['We’re a lab, a venue or a festival. Can we help?', `Yes please. Write to ${MAIL}.`],
    ],
  },
  joinS: {
    h: ['Get in', 'line'], p: 'Leave your email and we’ll write when there’s something real to show.',
    email: 'Email', name: 'Name (optional)', btn: 'Save my spot', busy: 'Saving…',
    fine: 'Only SafeSips news. Reply to any email and we’ll take you off.', priv: 'Privacy',
    bad: 'That email doesn’t look right. Check it and try again.',
    ok: 'Cheers! You’re in line.', okT: 'Check your inbox for a welcome email.',
    dup: 'You’re already in line. Cheers!',
    fail: 'That didn’t go through. Try again, or write to safesipss@gmail.com.',
  },
  foot: {
    line: 'Your night stays yours.', by: 'Made by high-schoolers in Bucharest, Romania',
    dis: 'SafeSips is a project in development, not a medical or forensic test. It can’t confirm that a drink is safe. In an emergency, call <a href="tel:112">112</a>.',
    privacy: 'Privacy', terms: 'Terms', app: 'The app', top: 'Back to the top',
  },
  nf: { t: 'Page not found', h: ['Empty', 'glass'], p: 'There’s nothing on this page.', b: 'Back to SafeSips' },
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
  lang: 'ro', href: '/ro/', legalDir: '/ro', locale: 'ro_RO',
  other: { lang: 'en', href: '/', short: 'EN', name: 'English' },
  title: 'SafeSips: pixul care îți verifică băutura',
  desc: 'Îl bagi în pahar. Caută semne că ți s-a pus ceva în băutură și te anunță pe telefon. Făcut de liceeni din București, sincer despre ce merge până acum.',
  skip: 'Sari la conținut', menu: 'Meniu', close: 'Închide', home: 'SafeSips, înapoi sus',
  nav: [['#pen', 'Pixul'], ['#reading', 'Citirea'], ['#app', 'Aplicația'], ['#tab', 'Ce e gata']],
  help: 'Ai nevoie de ajutor?', join: 'Intră la rând', soundOn: 'Pornește sunetul', soundOff: 'Oprește sunetul',
  hero: {
    h: ['Prietenul tău', 'de petrecere'],
    p: 'Un pix pe care îl bagi în pahar. Caută semne că ți s-a pus ceva în băutură și te anunță pe telefon. Suntem liceeni din București și îl construim chiar acum.',
    more: 'Urmărește linia',
    pick: 'Ce bei?',
    drinks: { juice: 'Suc', cola: 'Cola', wine: 'Vin', beer: 'Bere', water: 'Apă' },
  },
  guess: {
    h: ['Cineva a pus ceva', 'într-un pahar'], q: 'În care?', opts: ['Stânga', 'Mijloc', 'Dreapta'],
    a: ['Nu ai cum', 'să știi'],
    p: 'Nimeni n-are. E același pahar, de trei ori. Drogurile puse în băuturi n-au de multe ori nici gust, nici miros, nici culoare.',
    src: 'Sursa: HSE Irlanda', url: HSE,
  },
  pen: {
    h1: ['Arată ca', 'un pix'], p1: 'Negru mat, cu clemă. Stă în geantă sau în buzunar și nu te întreabă nimeni de el.',
    h2: ['Se poartă ca', 'un prieten'], p2: 'Nu ești sigur de un pahar? Bagi vârful. Un inel subțire de lumină îți arată că verifică.',
  },
  inside: {
    h: ['O picătură', 'două camere'],
    steps: [
      ['Intră prin vârf', 'Picătura se împarte în două. Jumătățile nu se mai întâlnesc, pentru că ce-i trebuie uneia o strică pe cealaltă.'],
      ['Prima cameră scoate acidul', 'Aproape orice băutură e acidă, iar acidul ascunde de senzor droguri precum ketamina și MDMA.'],
      ['A doua scoate oxigenul', 'Oxigenul din aer acoperă semnalul drogurilor precum Rohypnol. Camera asta îl consumă înainte.'],
      ['Apoi pixul ascultă', 'Trece o tensiune foarte mică prin ambele camere și măsoară curentul care se întoarce.'],
    ],
    note: 'Ăsta e designul. Canalele sunt calculate, dar încă nu sunt fabricate.',
  },
  reading: {
    h: ['Îți desenează', 'o linie'],
    p: 'Nu ghicești culori în lumina din club. Pixul transformă curentul într-o linie și o citește pentru tine.',
    flat: 'Plată', bump: 'Cu vârf', label: 'Încearcă ambele citiri',
    flatT: 'N-a observat nimic. Nu e o promisiune: îi pot scăpa lucruri. Dacă ceva ți se pare în neregulă, lasă paharul.',
    bumpT: 'Ceva de acolo reacționează. Pixul nu poate spune ce e și nici nu trebuie. Lasă paharul jos.',
    hard: 'Partea grea',
    hardT: 'Și băuturile curate desenează linii diferite. Schimbă băutura și uită-te. Acum lucrăm la asta: să-l învățăm ce înseamnă „normal”.',
    alt: 'Ilustrație a unei citiri: o linie care rămâne plată sau urcă într-un vârf.',
    ill: 'Ilustrație, nu date măsurate.',
  },
  phone: {
    h: ['Telefonul', 'află primul'],
    p: 'Îți scrie „posibil semnal”, niciodată „e sigur”. Cu o apăsare le spui celor cu care ai venit.',
    now: 'acum', t: 'Posibil semnal', b: 'Lasă jos băutura asta.', btn: 'Anunță gașca', sent: 'Gașca știe',
    chat: [['Ana', 'vin acum, stai lângă bar'], ['Mia', 'ți-am luat geaca, 2 min']],
    note: 'Concept. Pixul încă nu vorbește cu aplicația.',
  },
  app: {
    h: ['Aplicația', 'merge deja'],
    p: 'Nu trebuie să aștepți pixul. E gratuită și merge direct în browser.',
    list: [
      ['Locație aproximativă', 'Ceilalți văd un cerc de vreo 200 m, niciodată locul exact.'],
      ['Check-in-uri', 'Dacă nu răspunzi la timp, contactele tale de urgență primesc o alertă.'],
      ['Ajutor lângă tine', 'Poliție, spitale și locuri deschise non-stop.'],
    ],
    btn: 'Deschide aplicația', you: 'ești undeva pe aici', map: 'Hartă ilustrată, cu un cerc în jurul unei locații aproximative.',
  },
  tonight: {
    h: ['Dacă se întâmplă', 'în seara asta'],
    p: 'Pentru asta nu-ți trebuie nici pix, nici aplicație.',
    call: 'Sună la 112', callT: 'Dacă cineva leșină, nu poate sta treaz sau respiră greu. E gratuit în toată UE.',
    who: ['Eu', 'Altcineva'], whoL: 'Cine are nevoie de ajutor?',
    me: [
      ['Spune-i cuiva de încredere', 'Chiar acum. „Cred că mi s-a pus ceva în băutură.” Roagă persoana să stea cu tine.'],
      ['Spune-le celor de la bar', 'Sau pazei. Pot chema ajutor și îți pot găsi un loc liniștit.'],
      ['Nu pleca de unul singur', 'Și nici cu cineva abia cunoscut.'],
      ['Cere repede un test', 'Unele droguri ies din corp în mai puțin de 12 ore. Spune-le medicilor ce bănuiești.'],
    ],
    friend: [
      ['Stai acolo', 'Nici măcar un minut fără cineva alături. Starea se poate agrava repede.'],
      ['Spune-le celor de la bar', 'Pot chema ajutor și pot găsi un loc liniștit.'],
      ['Mergeți împreună acasă sau la spital', 'Dacă starea se agravează, sună la 112.'],
      ['Cereți repede un test', 'Unele droguri ies din corp în mai puțin de 12 ore. Spuneți-le medicilor ce bănuiți.'],
    ],
    fault: 'Nu e niciodată vina celui căruia i s-a pus ceva în băutură.',
    src: 'După sfaturile de la', and: 'și', note: 'Informații generale, nu sfat medical.', uk: UK, hse: HSE,
  },
  tab: {
    h: ['Bonul', 'sincer'], p: 'Ce e gata, ce nu e și ce n-o să treacă niciodată pe bon.',
    head: 'SafeSips, București', table: 'Masa 1, încă deschisă', item: 'Produs', state: 'Stadiu',
    rows: [
      ['Aplicația', 'Merge'],
      ['Designul pixului', 'Gata'],
      ['Chimia', 'În cercetare'],
      ['Canalele mici', 'Calculate, nefăcute'],
      ['Pix funcțional', 'Încă nu'],
      ['Cifre de acuratețe', 'Nemăsurate'],
      ['„Băutura ta e sigură”', 'Niciodată'],
    ],
    total: 'Total', totalT: 'Mai avem de lucru', thanks: 'Mulțumim că aștepți',
    faqH: 'Întrebări corecte',
    faq: [
      ['Când pot cumpăra unul?', 'Încă nu. Nu dăm o dată până nu avem un pix care merge. Cei de la rând află primii.'],
      ['Cât de precis e?', 'Nu știm încă. Publicăm cifrele după ce le măsoară un laborator independent, cu tot cu alarmele false.'],
      ['Găsește orice drog?', 'Nu. Cele două camere sunt gândite pentru două familii: ketamină și MDMA într-una, droguri de tip Rohypnol în cealaltă. GHB e încă o problemă deschisă pentru noi.'],
      ['Deci o linie plată înseamnă că e sigur?', 'Nu. Niciun test rapid nu poate promite asta. Dacă ceva ți se pare în neregulă, ai încredere în tine și lasă paharul.'],
      ['Nu pune asta vina pe victimă?', 'E o infracțiune, iar vina e a celui care o face. Pixul e pentru cine îl vrea și nimeni n-ar trebui să simtă că are nevoie de el.'],
      ['Avem un laborator, un club sau un festival. Putem ajuta?', `Da, vă rugăm. Scrieți-ne la ${MAIL}.`],
    ],
  },
  joinS: {
    h: ['Intră', 'la rând'], p: 'Lasă-ne emailul și îți scriem când avem ceva real de arătat.',
    email: 'Email', name: 'Nume (opțional)', btn: 'Ține-mi locul', busy: 'Se salvează…',
    fine: 'Doar noutăți SafeSips. Răspunzi la orice email și te scoatem.', priv: 'Confidențialitate',
    bad: 'Emailul nu pare corect. Verifică-l și încearcă din nou.',
    ok: 'Noroc! Ești la rând.', okT: 'Ți-am trimis un email de bun venit.',
    dup: 'Ești deja la rând. Noroc!',
    fail: 'N-a mers. Încearcă din nou sau scrie-ne la safesipss@gmail.com.',
  },
  foot: {
    line: 'Noaptea ta rămâne a ta.', by: 'Făcut de liceeni din București, România',
    dis: 'SafeSips e un proiect în dezvoltare, nu un test medical sau criminalistic. Nu poate confirma că o băutură e sigură. În caz de urgență, sună la <a href="tel:112">112</a>.',
    privacy: 'Confidențialitate', terms: 'Termeni', app: 'Aplicația', top: 'Înapoi sus',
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
