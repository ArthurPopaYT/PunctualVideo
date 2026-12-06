/**
 * Build-only semantic HTML snapshot injected inside <div id="root">...</div>.
 * Non-JS AI crawlers (OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot)
 * receive full headings, services, portfolio URLs, gear, regional coverage, and FAQs
 * on initial HTTP GET, while React's createRoot() replaces #root immediately in browsers.
 */

const SEMANTIC_SNAPSHOT = `
<div style="background:#060607;color:#f5f5f7;font-family:Inter,system-ui,-apple-system,sans-serif;max-width:72rem;margin:0 auto;padding:3rem 1.25rem;line-height:1.6">
  <header style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:1rem;padding-bottom:2rem;border-bottom:1px solid rgba(255,255,255,0.1)">
    <a href="https://punctual.video/" style="color:#f5f5f7;font-weight:700;text-decoration:none;font-size:1.125rem">PunctualVideo</a>
    <nav aria-label="Navigare principală" style="display:flex;flex-wrap:wrap;gap:1.25rem;font-size:0.9rem">
      <a href="#lucrari" style="color:#d4d4d8;text-decoration:none">Lucrări</a>
      <a href="#fotografie" style="color:#d4d4d8;text-decoration:none">Fotografie</a>
      <a href="#servicii" style="color:#d4d4d8;text-decoration:none">Servicii</a>
      <a href="#echipament" style="color:#d4d4d8;text-decoration:none">Echipament</a>
      <a href="#contact" style="color:#f5a623;text-decoration:none">Cere ofertă</a>
    </nav>
  </header>

  <main>
    <section id="acasa" style="padding:3rem 0">
      <h1>PunctualVideo — Filmări cu Drona 4K, Producție Video &amp; Fotografie în Arad și Vestul Țării</h1>
      <p>
        PunctualVideo (S.C. Mezidin Logistics S.R.L., cu baza în Arad) realizează filmări aeriene cu drona 4K,
        producție video comercială, monitorizare evoluție șantier, delimitări video pentru terenuri de sute de
        hectare și fotografie de eveniment în Arad, Timișoara, Oradea, Deva, Alba Iulia, Sibiu și Cluj-Napoca —
        cu sosire la oră fixă și livrare exact la termen.
      </p>
      <ul>
        <li>150+ proiecte livrate la termen</li>
        <li>50+ clienți și parteneri recurenți</li>
        <li>7 județe acoperite direct (plus deplasare oriunde în România)</li>
        <li>5+ ani de filmare și montaj</li>
      </ul>
    </section>

    <section id="servicii" style="padding:2rem 0;border-top:1px solid rgba(255,255,255,0.1)">
      <h2>Servicii de producție foto și video</h2>
      <article>
        <h3>Filmări Aeriene cu Drona 4K</h3>
        <p>Perspective aeriene curate pentru șantiere în evoluție, suprafețe mari de teren, hale industriale și proiecte imobiliare.</p>
        <ul>
          <li>Hyperlapse-uri urbane și evoluție șantier</li>
          <li>Delimitări grafice pentru terenuri de sute de hectare</li>
          <li>Inspecții vizuale și panorame 4K stabilizate</li>
        </ul>
      </article>
      <article>
        <h3>Producție Video &amp; Spoturi</h3>
        <p>Conținut video comercial și de prezentare filmat la sol cu rig stabilizat, gândit să convingă clienții din primele secunde.</p>
        <ul>
          <li>Spoturi pentru utilaje, companii și imobiliare</li>
          <li>Acoperire conferințe, gale și concerte live</li>
          <li>Formate 16:9 pentru web și 9:16 pentru social media</li>
        </ul>
      </article>
      <article>
        <h3>Fotografie de Eveniment &amp; Arhitectură</h3>
        <p>Fotografii clare din aer și de la sol pentru evenimente corporate, artiști pe scenă, clădiri de patrimoniu și portrete.</p>
        <ul>
          <li>Selecție și editare de culoare unitară</li>
          <li>Fotografie de scenă în condiții dificile de lumină</li>
          <li>Livrare rapidă în format web și rezoluție de tipar</li>
        </ul>
      </article>
      <article>
        <h3>Montaj, Colorizare &amp; Grafică</h3>
        <p>Post-producție completă, sincronizare audio curată și suprapuneri grafice precise pentru proiecte tehnice și promoționale.</p>
        <ul>
          <li>Color grading dedicat identității vizuale</li>
          <li>Trasare limite de proprietate direct pe filmare</li>
          <li>Termen ferm de predare stabilit din prima zi</li>
        </ul>
      </article>
    </section>

    <section id="lucrari" style="padding:2rem 0;border-top:1px solid rgba(255,255,255,0.1)">
      <h2>Portofoliu Video 4K &amp; Producții Selectate</h2>
      <ul>
        <li><a href="https://www.youtube.com/watch?v=kxyix_-_4sA" style="color:#f5a623">Aradul din Dronă — Hyperlapse 4K</a> (DJI Mavic 3 · 4K Hyperlapse · Arad): Panorame aeriene și secvențe hyperlapse de zi și de noapte realizate deasupra reperelor din Arad.</li>
        <li><a href="https://www.youtube.com/watch?v=J_aRqlP7hEI" style="color:#f5a623">TEDx Mețianu Street Youth Arad</a> (Eveniment &amp; Dronă): Secvențe oficiale cu drona și atmosferă din centrul orașului pentru conferința TEDx din Arad.</li>
        <li><a href="https://www.youtube.com/watch?v=4diGipRG7Kg" style="color:#f5a623">Excavator LiuGong — Spot Costa Utilaje</a> (Spot Comercial · Dronă + Gimbal): Spot video de prezentare industrială filmat pe teren pentru livrarea unui utilaj greu LiuGong.</li>
        <li><a href="https://www.youtube.com/watch?v=SWFaAp_vD8I" style="color:#f5a623">Delimitare Proprietate — Teren 405 ha</a> (Cartografiere Vizuală · 405 Hectare): Filmare aeriană cu trasare grafică clară a limitelor pentru suprafețe agricole și industriale mari.</li>
        <li><a href="https://www.youtube.com/watch?v=Oxdr92Uu6F4" style="color:#f5a623">Colegiul Național „Moise Nicoară” Arad</a> (Film Instituțional · 4K Sol &amp; Dronă): Prezentare arhitecturală și instituțională filmată la sol și din aer în rezoluție 4K.</li>
        <li><a href="https://www.youtube.com/watch?v=ml35Pa45cto" style="color:#f5a623">Râpa Roșie — Documentar Aerian 4K</a> (Documentar Natură · Județul Alba): Explorare cinematografică din dronă a formațiunilor geologice de la Râpa Roșie, Sebeș.</li>
        <li><a href="https://www.youtube.com/watch?v=OZZF1y2cla8" style="color:#f5a623">Is Gen Z Actually Different?</a> (Editorial &amp; Montaj): Producție editorială cu montaj alert, captare audio clară și structură narativă modernă.</li>
        <li><a href="https://www.youtube.com/watch?v=5paXTYE7TzA" style="color:#f5a623">Český Krumlov — Film de Călătorie</a> (Travel &amp; Arhitectură Medievală): Poveste vizuală și cadre atmosferice din orașul medieval Český Krumlov.</li>
      </ul>
    </section>

    <section id="echipament" style="padding:2rem 0;border-top:1px solid rgba(255,255,255,0.1)">
      <h2>Echipament profesional &amp; Arie de acoperire</h2>
      <ul>
        <li><strong>DJI Mavic 3:</strong> Senzor Hasselblad 4/3, 4K stabilizat, hyperlapse și autonomie extinsă pe șantiere și terenuri.</li>
        <li><strong>Rig Mirrorless + DJI Ronin:</strong> Stabilizare pe 3 axe și obiective luminoase pentru concerte, conferințe și spoturi.</li>
        <li><strong>Insta360 X5:</strong> Filmare 360° în 8K, reîncadrare liberă în montaj și cadre third-person fără operator vizibil.</li>
        <li><strong>GoPro Hero 10 Black:</strong> 5.3K cu monturi pe utilaje, vehicule sau în culise dinamice.</li>
      </ul>
      <h3>Orașe și județe acoperite direct din Arad</h3>
      <ul>
        <li><strong>Arad (Jud. Arad):</strong> Bază operațională, răspuns în aceeași zi.</li>
        <li><strong>Timișoara (Jud. Timiș):</strong> ~45 min pe autostrada A1.</li>
        <li><strong>Oradea (Jud. Bihor):</strong> ~1h 30m deplasare din Arad.</li>
        <li><strong>Deva (Jud. Hunedoara):</strong> ~1h 30m pe autostrada A1.</li>
        <li><strong>Alba Iulia (Jud. Alba):</strong> ~2h pe autostrada A1 / A10.</li>
        <li><strong>Sibiu (Jud. Sibiu):</strong> ~2h 30m pe autostrada A1.</li>
        <li><strong>Cluj-Napoca (Jud. Cluj):</strong> ~2h 45m pentru proiecte dedicate.</li>
      </ul>
      <h3>Pagini dedicate pe servicii și orașe</h3>
      <ul>
        <li><a href="/filmari-drona-arad/" style="color:#f5a623">Filmări cu Drona 4K în Arad</a></li>
        <li><a href="/filmari-drona-timisoara/" style="color:#f5a623">Filmări cu Drona 4K în Timișoara și Timiș</a></li>
        <li><a href="/filmari-drona-oradea/" style="color:#f5a623">Filmări cu Drona 4K în Oradea și Bihor</a></li>
        <li><a href="/delimitare-terenuri-santiere/" style="color:#f5a623">Delimitări Terenuri și Monitorizare Șantiere cu Drona</a></li>
        <li><a href="/productie-video-comerciala/" style="color:#f5a623">Producție Video Comercială, Spoturi și Filmări 360° 8K</a></li>
        <li><a href="/foto-video-evenimente-arad/" style="color:#f5a623">Foto &amp; Video Evenimente, Conferințe și Concerte Live</a></li>
      </ul>
    </section>

    <section id="faq" style="padding:2rem 0;border-top:1px solid rgba(255,255,255,0.1)">
      <h2>Întrebări frecvente</h2>
      <dl>
        <dt><strong>Ce servicii de filmare și fotografie oferă PunctualVideo?</strong></dt>
        <dd>PunctualVideo oferă filmări aeriene cu drona în 4K, producție video și spoturi comerciale la sol, filmări 360° în 8K cu Insta360 X5, fotografie de eveniment și arhitectură, precum și montaj, colorizare și trasare grafică a limitelor de proprietate.</dd>
        <dt><strong>În ce orașe și județe se deplasează PunctualVideo?</strong></dt>
        <dd>Baza operațională este în Arad, cu acoperire directă în 7 județe: Arad, Timișoara (~45 min pe A1), Oradea (~1h 30m), Deva (~1h 30m pe A1), Alba Iulia (~2h), Sibiu (~2h 30m) și Cluj-Napoca (~2h 45m), plus deplasare oriunde în România pentru proiecte dedicate.</dd>
        <dt><strong>Realizați filmări cu drona pentru evoluția șantierelor și delimitări de terenuri?</strong></dt>
        <dd>Da. PunctualVideo realizează monitorizare periodică a progresului de șantier, hyperlapse-uri 4K și filmări aeriene pentru suprafețe mari de teren (inclusiv delimitări de 405 hectare) cu limitele proprietății trasate grafic pe video.</dd>
        <dt><strong>Ce echipament profesional folosește echipa PunctualVideo?</strong></dt>
        <dd>Producțiile utilizează drona DJI Mavic 3 cu senzor Hasselblad 4/3 în 4K, camere mirrorless stabilizate pe gimbal DJI Ronin pe 3 axe, cameră 360° Insta360 X5 în 8K și GoPro Hero 10 Black (5.3K) pentru unghiuri de acțiune.</dd>
        <dt><strong>Oferiți contract și facturare pe firmă pentru companii?</strong></dt>
        <dd>Da. Toate proiectele sunt operate și facturate legal pe firmă prin S.C. Mezidin Logistics S.R.L., cu contract clar și termen ferm de predare stabilit din prima zi.</dd>
        <dt><strong>Cum pot cere o ofertă rapidă PunctualVideo?</strong></dt>
        <dd>Poți cere o ofertă direct pe WhatsApp la +40 740 013 808, telefonic la 0740 013 808, prin configuratorul de pe punctual.video/#contact sau pe email la mezidinlogistics@yahoo.com.</dd>
      </dl>
    </section>

    <section id="contact" style="padding:2rem 0;border-top:1px solid rgba(255,255,255,0.1)">
      <h2>Contact PunctualVideo</h2>
      <p>Firmă: S.C. Mezidin Logistics S.R.L. · Arad, România</p>
      <p>Telefon / WhatsApp: <a href="https://wa.me/40740013808" style="color:#f5a623">+40 740 013 808 (0740 013 808)</a></p>
      <p>Email: mezidinlogistics@yahoo.com · Instagram: <a href="https://instagram.com/arthur_popa" style="color:#f5a623">@arthur_popa</a></p>
    </section>
  </main>
</div>
`;

export function geoSnapshotPlugin() {
  return {
    name: 'punctual-geo-snapshot',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace('<div id="root"></div>', `<div id="root">${SEMANTIC_SNAPSHOT}</div>`);
    },
  };
}
