import fs from 'node:fs';
import path from 'node:path';

/**
 * Generates 6 standalone, fast-loading, pre-rendered HTML landing pages into dist/<slug>/index.html
 * targeting high-intent local and commercial queries in Arad & Western/Central Romania.
 */

export const SEO_PAGES = [
  {
    slug: 'filmari-drona-arad',
    navLabel: 'Filmări Dronă Arad',
    title: 'Filmări cu Drona Arad (4K) — Imobiliare, Șantiere & Evenimente | PunctualVideo',
    description:
      'Servicii profesionale de filmare cu drona 4K în Arad (DJI Mavic 3). Imobiliare, evoluție șantiere, delimitări terenuri și evenimente, cu livrare la termen. Sună: 0740 013 808.',
    h1: 'Filmări cu Drona 4K în Arad',
    lead: 'Echipa PunctualVideo are baza direct în Arad și oferă răspuns rapid în aceeași zi pentru filmări aeriene 4K cu DJI Mavic 3 (senzor Hasselblad 4/3), imobiliare, monitorizare șantiere, hyperlapse-uri urbane și evenimente — cu contract și facturare prin S.C. Mezidin Logistics S.R.L.',
    badge: 'Bază operațională Arad · Răspuns în aceeași zi',
    waText: 'Bună ziua! Doresc o ofertă pentru filmare cu drona 4K în Arad.',
    videoId: 'kxyix_-_4sA',
    videoTitle: 'Aradul din Dronă — Hyperlapse 4K (PunctualVideo)',
    videoThumb: 'https://i.ytimg.com/vi/kxyix_-_4sA/maxresdefault.jpg',
    photos: [
      { src: '/photos/photo-24.webp', alt: 'Eveniment TEDx Mețianu Street Youth Arad filmat de PunctualVideo' },
      { src: '/photos/photo-06.webp', alt: 'Concert și lumini de scenă surprinse în Arad' },
      { src: '/photos/photo-01.webp', alt: 'Fotografie aeriană și urbană la apus' },
    ],
    highlights: [
      'Filmare aeriană 4K stabilizată cu DJI Mavic 3 (senzor Hasselblad 4/3)',
      'Hyperlapse-uri urbane, prezentări imobiliare, hale și proprietăți din Arad',
      'Monitorizare periodică de șantier și delimitări grafice pentru terenuri mari',
      'Combinare fluidă cu cadre de la sol (DJI Ronin) și 360° 8K (Insta360 X5)',
    ],
    cityArea: 'Arad',
    faqs: [
      {
        q: 'Cât de repede puteți ajunge la o filmare cu drona în Arad?',
        a: 'Având baza operațională direct în Arad, putem programa și executa filmări în municipiu și județul Arad chiar în aceeași zi sau a doua zi, în funcție de condițiile meteo.',
      },
      {
        q: 'Ce tipuri de proiecte filmați cel mai des în Arad?',
        a: 'Realizăm filmări aeriene pentru dezvoltări imobiliare, evoluția lunară a șantierelor, hale industriale, delimitări vizuale pentru terenuri agricole și intravilane, plus evenimente și conferințe precum TEDx Arad.',
      },
      {
        q: 'Livrați materialul editat și colorizat, gata de publicat?',
        a: 'Da. Fiecare proiect include selecție, montaj ritmat, color grading, audio curat și livrare atât în format 16:9 pentru website/YouTube, cât și în format 9:16 pentru Reels/TikTok.',
      },
      {
        q: 'Se poate emite factură pe firmă pentru companii din Arad?',
        a: 'Da, toate serviciile sunt contractate și facturate legal pe firmă prin S.C. Mezidin Logistics S.R.L., cu termen ferm de predare stabilit din prima zi.',
      },
    ],
  },
  {
    slug: 'filmari-drona-timisoara',
    navLabel: 'Filmări Dronă Timișoara',
    title: 'Filmări cu Drona Timișoara (4K) — Corporate, Imobiliare & Șantiere | PunctualVideo',
    description:
      'Filmări cu drona 4K și producție video în Timișoara și județul Timiș (~45 min pe A1). Dezvoltări rezidențiale, parcuri logistice, conferințe și șantiere. Telefon: 0740 013 808.',
    h1: 'Filmări cu Drona 4K în Timișoara și Județul Timiș',
    lead: 'Ajungem în Timișoara în aproximativ 45 de minute pe autostrada A1, pregătiți cu dronă DJI Mavic 3, rig stabilizat DJI Ronin și cameră Insta360 X5 8K pentru proiecte imobiliare, parcuri logistice, conferințe corporate și spoturi comerciale.',
    badge: 'Deplasare ~45 min pe autostrada A1 · Timișoara & Timiș',
    waText: 'Bună ziua! Doresc o ofertă pentru filmare cu drona / video în Timișoara.',
    videoId: 'J_aRqlP7hEI',
    videoTitle: 'TEDx Mețianu Street Youth — Producție Aeriană & Eveniment',
    videoThumb: 'https://i.ytimg.com/vi/J_aRqlP7hEI/maxresdefault.jpg',
    photos: [
      { src: '/photos/photo-25.webp', alt: 'Conferință și eveniment corporate filmat de PunctualVideo' },
      { src: '/photos/photo-20.webp', alt: 'Acoperire scenă și concert live în lumină de seară' },
      { src: '/photos/photo-04.webp', alt: 'Cadru panoramic aerian în lumină naturală' },
    ],
    highlights: [
      'Deplasare rapidă în Timișoara, Dumbrăvița, Giroc, Ghiroda și parcurile industriale din Timiș',
      'Filmare ansambluri rezidențiale, centre logistice, lansări de brand și conferințe',
      'Echipament complet: aerian 4K, sol stabilizat pe 3 axe și 360° în 8K',
      'Sosire la oră fixă și livrare rapidă în formate 16:9 și 9:16',
    ],
    cityArea: 'Timișoara',
    faqs: [
      {
        q: 'Lucrați frecvent în Timișoara și localitățile limitrofe?',
        a: 'Da. Timișoara este la ~45 de minute de baza noastră pe autostrada A1, acoperind frecvent proiecte în oraș și în zonele rezidențiale/industriale din Dumbrăvița, Giroc, Ghiroda, Moșnița și Chisoda.',
      },
      {
        q: 'Ce include un pachet foto-video pentru ansambluri rezidențiale în Timișoara?',
        a: 'Combinăm cadrele aeriene 4K de ansamblu (accese, vecinătăți, stadiu lucrări) cu filmări de la sol stabilizate la interior/exterior și fotografii editate unitar pentru site și promovare.',
      },
      {
        q: 'Puteți filma conferințe, lansări sau evenimente corporate în Timișoara?',
        a: 'Da. Acoperim atât partea video (aftermovie, interviuri, cadre aeriene cu locația), cât și fotografia de eveniment în condiții dificile de lumină.',
      },
      {
        q: 'Cum pot rezerva o filmare în Timișoara?',
        a: 'Ne poți suna direct la 0740 013 808 sau trimite locația și data dorită pe WhatsApp pentru o ofertă exactă în aceeași zi.',
      },
    ],
  },
  {
    slug: 'filmari-drona-oradea',
    navLabel: 'Filmări Dronă Oradea',
    title: 'Filmări cu Drona Oradea & Bihor (4K) — Industrial, Imobiliare & Spoturi | PunctualVideo',
    description:
      'Filmări aeriene 4K cu drona și producție video comercială în Oradea și Bihor. Hale logistice, utilaje, hoteluri, imobiliare și monitorizare șantiere. Sună: 0740 013 808.',
    h1: 'Filmări cu Drona 4K în Oradea și Județul Bihor',
    lead: 'Asigurăm deplasare directă în Oradea și în tot județul Bihor (~1h 30m din Arad) pentru spoturi industriale, hale logistice, dezvoltări imobiliare, turism și monitorizare continuă a șantierelor.',
    badge: 'Acoperire directă Oradea & Bihor · ~1h 30m din Arad',
    waText: 'Bună ziua! Doresc o ofertă pentru filmare cu drona / video în Oradea.',
    videoId: '4diGipRG7Kg',
    videoTitle: 'Excavator LiuGong — Spot Comercial Industrial (PunctualVideo)',
    videoThumb: 'https://i.ytimg.com/vi/4diGipRG7Kg/maxresdefault.jpg',
    photos: [
      { src: '/photos/photo-02.webp', alt: 'Fotografie de arhitectură și repere urbane' },
      { src: '/photos/photo-04.webp', alt: 'Peisaj natural și lac surprins din perspectivă curată' },
      { src: '/photos/photo-24.webp', alt: 'Eveniment și prezentare pe scenă' },
    ],
    highlights: [
      'Spoturi comerciale pentru parcuri industriale, utilaje grele și centre logistice din Bihor',
      'Filmări 4K pentru hoteluri, pensiuni, turism și proiecte rezidențiale din Oradea și Băile Felix',
      'Urmărire periodică de șantier și delimitări vizuale pentru terenuri extinse',
      'Facturare B2B pe firmă prin S.C. Mezidin Logistics S.R.L.',
    ],
    cityArea: 'Oradea',
    faqs: [
      {
        q: 'Cât durează mobilizarea echipei pentru o filmare în Oradea?',
        a: 'Deplasarea din Arad către Oradea durează ~1h 30m, astfel încât putem acoperi eficient filmări comerciale, industriale sau de șantier dintr-o singură zi de producție.',
      },
      {
        q: 'Realizați spoturi pentru parcuri industriale și utilaje în Bihor?',
        a: 'Da. Avem experiență dovedită în filmări industriale și utilaje grele (de exemplu spotul Costa Utilaje · LiuGong), combinând drona 4K cu rig-ul de la sol și camere de acțiune montate pe utilaj.',
      },
      {
        q: 'Putem comanda fotografii și video pentru hoteluri sau proiecte imobiliare din Oradea?',
        a: 'Da. Livrăm pachete complete foto + video atât pentru prezentări turistice (Oradea, Băile Felix), cât și pentru ansambluri rezidențiale sau spații comerciale.',
      },
      {
        q: 'Care este modalitatea de plată și contractare?',
        a: 'Lucrăm cu contract și factură fiscală emisă de S.C. Mezidin Logistics S.R.L., cu termen clar de livrare.',
      },
    ],
  },
  {
    slug: 'delimitare-terenuri-santiere',
    navLabel: 'Delimitări Terenuri & Șantiere',
    title: 'Delimitare Terenuri & Monitorizare Șantiere cu Drona 4K | PunctualVideo',
    description:
      'Filmări cu drona pentru delimitarea vizuală a terenurilor (până la 405+ ha) și monitorizare progres șantier în Arad, Timișoara, Oradea, Cluj, Alba, Deva, Sibiu. Sună: 0740 013 808.',
    h1: 'Delimitări Terenuri și Monitorizare Șantiere cu Drona 4K',
    lead: 'Transformăm terenurile greu de înțeles din poze de la sol în prezentări aeriene clare: trasăm grafic limitele de proprietate direct pe filmarea 4K (inclusiv proiecte de 405 hectare) și documentăm evoluția lunară a șantierelor din Vestul și Centrul României.',
    badge: 'Proiecte dovedite până la 405 ha · Grafică & 4K',
    waText: 'Bună ziua! Doresc o ofertă pentru filmare teren / delimitare proprietate sau monitorizare șantier.',
    videoId: 'SWFaAp_vD8I',
    videoTitle: 'Delimitare Proprietate — Teren de 405 ha filmat cu drona',
    videoThumb: 'https://i.ytimg.com/vi/SWFaAp_vD8I/maxresdefault.jpg',
    photos: [
      { src: '/photos/photo-04.webp', alt: 'Cadru aerian larg pentru prezentare geografică și teren' },
      { src: '/photos/photo-01.webp', alt: 'Panoramă urbană și căi de acces văzute de sus' },
      { src: '/photos/photo-02.webp', alt: 'Detaliu de arhitectură și construcție' },
    ],
    highlights: [
      'Trasare grafică precisă a limitelor de proprietate, drumurilor de acces și vecinătăților',
      'Acoperire aeriană pentru suprafețe agricole, industriale sau intravilane de zeci–sute de hectare',
      'Raportare video recurentă pentru evoluția șantierelor (fundație, structură, fațade, recepție)',
      'Material optimizat pentru anunțuri imobiliare, investitori, bănci și raportare internă',
    ],
    cityArea: 'Arad, Timișoara, Oradea, Cluj-Napoca, Deva, Alba Iulia, Sibiu',
    faqs: [
      {
        q: 'Cum realizați delimitarea grafică a unui teren pe filmarea cu drona?',
        a: 'Pe baza extrasului CF, a planului cadastral sau a coordonatelor furnizate de client, trasăm în post-producție conturul și reperele terenului direct peste filmarea 4K, evidențiind frontul stradal, suprafața și căile de acces.',
      },
      {
        q: 'Puteți filma suprafețe foarte mari (zeci sau sute de hectare)?',
        a: 'Da. Am realizat filmări și delimitări vizuale pentru terenuri agricole și investiționale de 405 hectare, folosind DJI Mavic 3 cu autonomie extinsă și baterii de rezervă.',
      },
      {
        q: 'Cum funcționează monitorizarea lunară a unui șantier?',
        a: 'Stabilim împreună unghiurile fixe și calendarul vizitelor (săptămânal, bilunar sau lunar), iar la final livrăm atât clipurile pe etape, cât și montajul comparativ al evoluției lucrărilor.',
      },
      {
        q: 'În ce județe vă deplasați pentru filmări de șantiere și terenuri?',
        a: 'Acoperim direct Arad, Timișoara, Oradea, Deva, Alba Iulia, Sibiu și Cluj-Napoca, iar pentru șantiere mari sau proiecte dedicate ne deplasăm oriunde în România.',
      },
    ],
  },
  {
    slug: 'productie-video-comerciala',
    navLabel: 'Producție Video Comercială',
    title: 'Producție Video Comercială, Spoturi Utilaje & 360° 8K | PunctualVideo',
    description:
      'Spoturi publicitare, filme de prezentare companii, utilaje grele și filmare 360° în 8K (Insta360 X5) în Arad și Vestul Țării. Livrare 16:9 & 9:16. Contact: 0740 013 808.',
    h1: 'Producție Video Comercială, Spoturi și Filmări 360° în 8K',
    lead: 'Creăm spoturi video de produs, prezentări pentru companii și instituții, plus filmări 360° în 8K pe Insta360 X5 — combinând drona DJI Mavic 3 cu stabilizarea pe 3 axe DJI Ronin și camere de acțiune 5.3K.',
    badge: 'Dronă 4K + Rig DJI Ronin + Insta360 X5 8K',
    waText: 'Bună ziua! Doresc o ofertă pentru un spot video comercial / film de prezentare companie.',
    videoId: '4diGipRG7Kg',
    videoTitle: 'Excavator LiuGong, livrat de Costa Utilaje — Spot PunctualVideo',
    videoThumb: 'https://i.ytimg.com/vi/4diGipRG7Kg/maxresdefault.jpg',
    photos: [
      { src: '/photos/photo-25.webp', alt: 'Prezentare corporate și conferință filmată de PunctualVideo' },
      { src: '/photos/photo-18.webp', alt: 'Portret profesional realizat în cadrul evenimentului' },
      { src: '/photos/photo-01.webp', alt: 'Colorizare cinematică la apus' },
    ],
    highlights: [
      'Spoturi B2B pentru utilaje, fabrici, showroom-uri auto și dezvoltatori imobiliari',
      'Filme de prezentare instituționale (exemplu: Colegiul Național „Moise Nicoară” Arad)',
      'Filmare 360° în 8K cu Insta360 X5 pentru cadre dinamice imposibile și reîncadrare în montaj',
      'Livrare simultană 16:9 (site & YouTube) și 9:16 (Reels, TikTok, Ads)',
    ],
    cityArea: 'Vestul & Centrul României',
    faqs: [
      {
        q: 'Ce aduce în plus camera Insta360 X5 în producțiile comerciale?',
        a: 'Insta360 X5 filmează 360° în 8K cu senzori duali de 1/1.28", permițând cadre tip „third-person” fără operator vizibil, urmăriri fluide pe utilaje sau vehicule și reîncadrare precisă pentru formate verticale și orizontale.',
      },
      {
        q: 'Ce tipuri de companii apelează la spoturile comerciale PunctualVideo?',
        a: 'Colaborăm cu distribuitori de utilaje grele (Costa Utilaje · LiuGong), firme de construcții, dezvoltatori imobiliari, școli/instituții și organizatori de evenimente din Arad și Vestul țării.',
      },
      {
        q: 'Ajutați și cu structura clipului înainte de filmare?',
        a: 'Da. Stabilim împreună din prima discuție cadrele esențiale, ordinea filmării, durata ideală și mesajele-cheie, astfel încât ziua de filmare să decurgă punctual.',
      },
      {
        q: 'Cum primim versiunile pentru rețelele sociale?',
        a: 'Livrăm exporturile curate în rezoluție 4K, atât varianta principală 16:9 pentru website și prezentări, cât și tăieturi verticale 9:16 pentru Instagram Reels, TikTok sau campanii plătite.',
      },
    ],
  },
  {
    slug: 'foto-video-evenimente-arad',
    navLabel: 'Foto-Video Evenimente',
    title: 'Foto & Video Evenimente, Conferințe și Concerte Arad & Vest | PunctualVideo',
    description:
      'Acoperire foto-video profesională pentru conferințe (TEDx), concerte live, gale și evenimente corporate în Arad, Timișoara, Oradea și Cluj. Sună: 0740 013 808.',
    h1: 'Foto & Video pentru Evenimente, Conferințe și Concerte Live',
    lead: 'Surprindem energia reală a conferințelor, concertelor și evenimentelor corporate din Arad și Vestul țării — cu experiență directă pe scenă în lumină dificilă (inclusiv TEDx Mețianu Street Youth Arad), rig stabilizat și livrare rapidă.',
    badge: 'Experiență live TEDx, concerte & evenimente corporate',
    waText: 'Bună ziua! Doresc o ofertă foto-video pentru un eveniment / conferință / concert.',
    videoId: 'J_aRqlP7hEI',
    videoTitle: 'TEDx Mețianu Street Youth Arad — Dronă & Eveniment',
    videoThumb: 'https://i.ytimg.com/vi/J_aRqlP7hEI/maxresdefault.jpg',
    photos: [
      { src: '/photos/photo-06.webp', alt: 'Concert live cu lumini de scenă și lasere' },
      { src: '/photos/photo-13.webp', alt: 'Solistă vocală și pian live pe scenă' },
      { src: '/photos/photo-24.webp', alt: 'Speaker pe scena TEDx Arad' },
    ],
    highlights: [
      'Fotografie de scenă în lumină dinamică de concert, teatru, lasere și conferințe',
      'Aftermovie 4K dynamic cu secvențe aeriene ale locației și sunet curat',
      'Portrete editoriale pentru speakeri, artiști, invitați și echipe corporate',
      'Selecție și editare de culoare unitară, gata de publicat rapid după eveniment',
    ],
    cityArea: 'Arad, Timișoara, Oradea, Cluj-Napoca, Deva, Alba Iulia, Sibiu',
    faqs: [
      {
        q: 'Aveți experiență la evenimente live cu lumini dificile de scenă?',
        a: 'Da — portofoliul nostru include concerte live cu lasere, spectacole de dans, gale și conferința TEDx Mețianu Street Youth Arad, folosind obiective luminoase și rig stabilizat pe 3 axe.',
      },
      {
        q: 'Putem comanda și fotografie și video în aceeași echipă?',
        a: 'Da, oferim pachete integrate foto + video (inclusiv cadre aeriene cu drona acolo unde locația și legislația permit), cu stil vizual unitar.',
      },
      {
        q: 'Cât de repede livrați fotografiile de eveniment pentru presă și social media?',
        a: 'Stabilim termenul exact din prima zi — putem livra inclusiv o selecție rapidă de fotografii editate la scurt timp după eveniment, urmată de galeria completă și aftermovie-ul 4K.',
      },
      {
        q: 'Vă deplasați și în afara orașului Arad pentru evenimente?',
        a: 'Da, acoperim frecvent Timișoara, Oradea, Cluj-Napoca, Deva, Alba Iulia, Sibiu și ne deplasăm oriunde în țară pentru conferințe, festivaluri sau evenimente corporate.',
      },
    ],
  },
];

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function buildJsonLd(page) {
  const pageUrl = `https://punctual.video/${page.slug}/`;
  return JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': ['LocalBusiness', 'ProfessionalService'],
          '@id': 'https://punctual.video/#organization',
          name: 'PunctualVideo',
          legalName: 'S.C. Mezidin Logistics S.R.L.',
          url: 'https://punctual.video/',
          image: 'https://punctual.video/og-cover.jpg',
          logo: 'https://punctual.video/apple-touch-icon.png',
          telephone: '+40740013808',
          email: 'mezidinlogistics@yahoo.com',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Arad',
            addressRegion: 'Arad',
            addressCountry: 'RO',
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: 46.1866,
            longitude: 21.3123,
          },
          areaServed: [
            { '@type': 'City', name: 'Arad' },
            { '@type': 'City', name: 'Timișoara' },
            { '@type': 'City', name: 'Oradea' },
            { '@type': 'City', name: 'Cluj-Napoca' },
            { '@type': 'City', name: 'Deva' },
            { '@type': 'City', name: 'Alba Iulia' },
            { '@type': 'City', name: 'Sibiu' },
            { '@type': 'Country', name: 'România' },
          ],
          sameAs: ['https://instagram.com/arthur_popa'],
        },
        {
          '@type': 'Service',
          '@id': `${pageUrl}#service`,
          name: page.h1,
          description: page.description,
          provider: { '@id': 'https://punctual.video/#organization' },
          areaServed: page.cityArea,
          url: pageUrl,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'PunctualVideo',
              item: 'https://punctual.video/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: page.navLabel,
              item: pageUrl,
            },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: page.faqs.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
      ],
    },
    null,
    2,
  );
}

function renderPageHtml(page) {
  const canonicalUrl = `https://punctual.video/${page.slug}/`;
  const waHref = `https://wa.me/40740013808?text=${encodeURIComponent(page.waText)}`;
  const otherLinks = SEO_PAGES.filter((p) => p.slug !== page.slug)
    .map(
      (p) =>
        `<a href="/${p.slug}/" class="link-chip">${escapeHtml(p.navLabel)}</a>`,
    )
    .join('\n          ');

  const highlightsHtml = page.highlights
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('\n          ');

  const photosHtml = page.photos
    .map(
      (ph) =>
        `<figure class="photo-card"><img src="${escapeHtml(ph.src)}" alt="${escapeHtml(ph.alt)}" loading="lazy" /></figure>`,
    )
    .join('\n        ');

  const faqsHtml = page.faqs
    .map(
      (faq, i) => `
        <details class="faq-item"${i === 0 ? ' open' : ''}>
          <summary>${escapeHtml(faq.q)}</summary>
          <p>${escapeHtml(faq.a)}</p>
        </details>`,
    )
    .join('\n');

  return `<!doctype html>
<html lang="ro">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(page.title)}</title>
    <meta name="description" content="${escapeHtml(page.description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <meta name="msvalidate.01" content="9E3822B81A78F249729B26ABA593950D" />
    <meta name="theme-color" content="#050506" />
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="alternate" type="text/plain" title="LLMs.txt" href="https://punctual.video/llms.txt" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />

    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:title" content="${escapeHtml(page.title)}" />
    <meta property="og:description" content="${escapeHtml(page.description)}" />
    <meta property="og:image" content="https://punctual.video/og-cover.jpg" />
    <meta property="og:site_name" content="PunctualVideo" />
    <meta property="og:locale" content="ro_RO" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(page.title)}" />
    <meta name="twitter:description" content="${escapeHtml(page.description)}" />
    <meta name="twitter:image" content="https://punctual.video/og-cover.jpg" />

    <script type="application/ld+json">
${buildJsonLd(page)}
    </script>

    <style>
      @font-face {
        font-family: 'Plus Jakarta Sans';
        font-style: normal;
        font-weight: 500 800;
        font-display: swap;
        src: url('/fonts/plus-jakarta-sans-latin-ext-wght-normal.woff2') format('woff2');
      }
      @font-face {
        font-family: 'Inter';
        font-style: normal;
        font-weight: 400 600;
        font-display: swap;
        src: url('/fonts/inter-latin-ext-wght-normal.woff2') format('woff2');
      }
      :root {
        --bg: #060607;
        --surface: rgba(255, 255, 255, 0.035);
        --border: rgba(255, 255, 255, 0.11);
        --ink: #f5f5f7;
        --mute: #a1a1aa;
        --gold: #f5a623;
      }
      * { box-sizing: border-box; }
      html { scroll-behavior: smooth; background: var(--bg); color: var(--ink); }
      body {
        margin: 0;
        font-family: 'Inter', system-ui, -apple-system, sans-serif;
        background: radial-gradient(75% 45% at 50% 0%, rgba(245, 166, 35, 0.1), transparent 70%), var(--bg);
        color: var(--ink);
        line-height: 1.6;
        -webkit-font-smoothing: antialiased;
      }
      .wrap { max-width: 1120px; margin: 0 auto; padding: 0 1.25rem; }
      header.top {
        position: sticky; top: 0; z-index: 20;
        backdrop-filter: saturate(180%) blur(20px);
        -webkit-backdrop-filter: saturate(180%) blur(20px);
        background: rgba(6, 6, 7, 0.8);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .nav-inner {
        display: flex; align-items: center; justify-content: space-between; gap: 1rem;
        height: 4rem;
      }
      .brand {
        display: inline-flex; align-items: center; gap: 0.55rem;
        text-decoration: none; color: var(--ink);
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-weight: 700; font-size: 1rem; letter-spacing: -0.02em;
      }
      .brand-mark { position: relative; display: inline-block; width: 38px; height: 26px; }
      .brand-mark img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
      .brand span.gold { color: var(--gold); }
      .nav-links { display: flex; align-items: center; gap: 1.25rem; flex-wrap: wrap; }
      .nav-links a { color: var(--mute); text-decoration: none; font-size: 0.875rem; transition: color 0.2s; }
      .nav-links a:hover { color: var(--ink); }
      .nav-cta {
        display: inline-flex; align-items: center; gap: 0.45rem;
        background: var(--ink); color: #000; text-decoration: none;
        padding: 0.48rem 1rem; border-radius: 999px; font-size: 0.85rem; font-weight: 600;
      }
      .hero { padding: 4.5rem 0 3rem; }
      .badge {
        display: inline-flex; align-items: center; gap: 0.5rem;
        font-size: 0.78rem; color: var(--gold); letter-spacing: 0.04em;
        border: 1px solid rgba(245, 166, 35, 0.28);
        background: rgba(245, 166, 35, 0.07);
        padding: 0.35rem 0.85rem; border-radius: 999px;
      }
      h1 {
        margin: 1.25rem 0 0;
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: clamp(2.1rem, 5vw, 3.75rem);
        font-weight: 800; line-height: 1.06; letter-spacing: -0.035em;
        max-width: 19ch;
      }
      .lead {
        margin: 1.25rem 0 0; max-width: 68ch;
        font-size: 1.08rem; color: #c4c4cc;
      }
      .cta-row { display: flex; flex-wrap: wrap; gap: 0.85rem; margin-top: 2rem; }
      .btn-primary {
        display: inline-flex; align-items: center; justify-content: center;
        background: #fff; color: #000; text-decoration: none;
        padding: 0.85rem 1.5rem; border-radius: 999px; font-weight: 600; font-size: 0.95rem;
      }
      .btn-primary:hover { background: #e8e8ed; }
      .btn-secondary {
        display: inline-flex; align-items: center; justify-content: center;
        border: 1px solid rgba(245, 166, 35, 0.45);
        background: rgba(245, 166, 35, 0.1);
        color: #fff; text-decoration: none;
        padding: 0.85rem 1.5rem; border-radius: 999px; font-weight: 600; font-size: 0.95rem;
      }
      .btn-secondary:hover { background: rgba(245, 166, 35, 0.2); }
      section { padding: 3.25rem 0; border-top: 1px solid rgba(255, 255, 255, 0.08); }
      h2 {
        margin: 0 0 1.25rem;
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: clamp(1.45rem, 3vw, 2.2rem);
        letter-spacing: -0.03em; font-weight: 700;
      }
      .video-box {
        position: relative; width: 100%; aspect-ratio: 16 / 9;
        border-radius: 22px; overflow: hidden;
        border: 1px solid var(--border); background: #000;
      }
      .video-box iframe { width: 100%; height: 100%; border: 0; }
      .grid-2 { display: grid; gap: 2rem; grid-template-columns: 1fr; }
      @media (min-width: 820px) { .grid-2 { grid-template-columns: 1.1fr 0.9fr; align-items: start; } }
      ul.clean { margin: 0; padding: 0; list-style: none; display: grid; gap: 0.85rem; }
      ul.clean li {
        padding: 0.9rem 1.1rem; border-radius: 14px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        background: var(--surface); color: #e4e4e7; font-size: 0.95rem;
      }
      .gear-box {
        padding: 1.5rem; border-radius: 18px;
        border: 1px solid rgba(255, 255, 255, 0.09); background: var(--surface);
      }
      .gear-box h3 { margin: 0 0 0.75rem; font-size: 1.05rem; color: var(--gold); }
      .gear-box p { margin: 0.55rem 0; font-size: 0.92rem; color: #d4d4d8; }
      .photos { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
      .photo-card {
        margin: 0; border-radius: 16px; overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.09); aspect-ratio: 16 / 10; background: #111;
      }
      .photo-card img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .faq-list { display: grid; gap: 0.75rem; }
      details.faq-item {
        border: 1px solid rgba(255, 255, 255, 0.09); border-radius: 14px;
        background: var(--surface); padding: 1rem 1.25rem;
      }
      details.faq-item summary {
        cursor: pointer; font-weight: 600; color: var(--ink); font-size: 0.98rem;
      }
      details.faq-item p { margin: 0.75rem 0 0; color: #c4c4cc; font-size: 0.93rem; }
      .cross-links { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 1rem; }
      .link-chip {
        text-decoration: none; color: #d4d4d8; font-size: 0.85rem;
        border: 1px solid rgba(255, 255, 255, 0.12);
        padding: 0.45rem 0.9rem; border-radius: 999px;
      }
      .link-chip:hover { border-color: var(--gold); color: #fff; }
      footer {
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        padding: 2.25rem 0; color: var(--mute); font-size: 0.85rem;
      }
      .footer-row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1rem; }
      @media (max-width: 640px) { .nav-links { display: none; } }
    </style>
  </head>
  <body>
    <header class="top">
      <div class="wrap nav-inner">
        <a href="/" class="brand">
          <span class="brand-mark" aria-hidden="true">
            <img src="/brand/logo-v.png" alt="" />
            <img src="/brand/logo-aperture.png" alt="" />
          </span>
          <span>Punctual<span class="gold">Video</span></span>
        </a>
        <nav class="nav-links" aria-label="Navigare rapidă">
          <a href="/">Acasă (Experiență 3D)</a>
          <a href="#video">Exemplu Video</a>
          <a href="#servicii">Ce Includem</a>
          <a href="#faq">Întrebări Frecvente</a>
        </nav>
        <a href="tel:+40740013808" class="nav-cta">0740 013 808</a>
      </div>
    </header>

    <main class="wrap">
      <div class="hero">
        <span class="badge">${escapeHtml(page.badge)}</span>
        <h1>${escapeHtml(page.h1)}</h1>
        <p class="lead">${escapeHtml(page.lead)}</p>
        <div class="cta-row">
          <a href="tel:+40740013808" class="btn-primary">Sună acum: 0740 013 808</a>
          <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn-secondary">Cere ofertă pe WhatsApp</a>
        </div>
      </div>

      <section id="video">
        <h2>Exemplu real de producție</h2>
        <div class="video-box">
          <iframe
            src="https://www.youtube-nocookie.com/embed/${page.videoId}?rel=0"
            title="${escapeHtml(page.videoTitle)}"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
          ></iframe>
        </div>
      </section>

      <section id="servicii">
        <h2>Ce includem și ce echipament folosim</h2>
        <div class="grid-2">
          <ul class="clean">
            ${highlightsHtml}
          </ul>
          <div class="gear-box">
            <h3>Arsenal de producție PunctualVideo</h3>
            <p><strong>DJI Mavic 3:</strong> Senzor Hasselblad 4/3, filmare aeriană 4K stabilizată și hyperlapse-uri urbane.</p>
            <p><strong>Mirrorless + DJI Ronin:</strong> Stabilizare pe 3 axe și obiective luminoase pentru interior, evenimente și spoturi.</p>
            <p><strong>Insta360 X5:</strong> Filmare 360° în 8K cu reîncadrare liberă și cadre third-person fără operator vizibil.</p>
            <p><strong>GoPro Hero 10 Black:</strong> 5.3K pentru unghiuri dinamice pe utilaje sau vehicule.</p>
          </div>
        </div>
      </section>

      <section id="galerie">
        <h2>Cadre din portofoliu</h2>
        <div class="photos">
          ${photosHtml}
        </div>
      </section>

      <section id="faq">
        <h2>Întrebări frecvente</h2>
        <div class="faq-list">
          ${faqsHtml}
        </div>
      </section>

      <section id="zone">
        <h2>Explorează și celelalte servicii și zone</h2>
        <div class="cross-links">
          <a href="/" class="link-chip">Pagina principală PunctualVideo</a>
          ${otherLinks}
        </div>
      </section>
    </main>

    <footer>
      <div class="wrap footer-row">
        <span>© ${new Date().getFullYear()} PunctualVideo · S.C. Mezidin Logistics S.R.L. · Arad, România</span>
        <span>Telefon / WhatsApp: <a href="tel:+40740013808" style="color:#f5a623;text-decoration:none">0740 013 808</a> · Email: mezidinlogistics@yahoo.com</span>
      </div>
    </footer>
  </body>
</html>
`;
}

export function seoPagesPlugin() {
  return {
    name: 'punctual-seo-pages',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      for (const page of SEO_PAGES) {
        const pageDir = path.join(distDir, page.slug);
        fs.mkdirSync(pageDir, { recursive: true });
        fs.writeFileSync(path.join(pageDir, 'index.html'), renderPageHtml(page), 'utf8');
      }
      console.log(`[seo-pages] Generated ${SEO_PAGES.length} static SEO pages in dist/`);
    },
  };
}
