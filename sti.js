<<<<<<< Updated upstream
import { Regler } from "./classes.js";
=======
>>>>>>> Stashed changes
// Denne fil laver HTML'en til stierne og søerne.
// Den indeholder INGEN data selv. Den får data ind som parametre
// (en stald, et sti-nummer og en liste af søer) og returnerer HTML
// som tekst (template strings med backticks ` `).
//
// Opbygning, fra mindst til størst:
//
//   flytPanel(so)      -> boksen, hvor man vælger, hvor soen skal flyttes hen
//   soRække(so)        -> én so i listen (navn, id, Flyt- og Afgang-knap)
//                         + dens flytPanel
//   stiKort(...)       -> ét kort for én sti, fx "Sti L4", med alle søer
//                         i stien (bygget af soRække'er)
//
//   aktiverFlytKnapper -> gør Flyt-knapperne klikbare (åbner/lukker panelet)
//
// Funktioner med "export" foran kan importeres i andre filer (fx test.js).
// flytPanel har ikke export, fordi den kun bruges her i filen.
// =====================================================================


// ---------------------------------------------------------------------
// flytPanel(so)
// Laver boksen, hvor man vælger, hvor soen skal flyttes hen.
// Boksen starter skjult (attributten "hidden") og vises først,
// når man klikker på "Flyt" (se aktiverFlytKnapper nederst).
//
// Parameter:
//   so - et so-objekt, fx { id: 1702, navn: "Gerda", ... }
//
// Returnerer: HTML som tekst.
//
// NB: Valgmulighederne i de to <select> er skrevet fast ind lige nu
// (Drægtighedsstald, D5, D6). De skal senere laves ud fra de rigtige
// stalde, og hvor mange ledige pladser der er i hver sti.
// ---------------------------------------------------------------------

<<<<<<< Updated upstream
function flytPanel(so, staldNavn) {
  // De  stalde soen må flytte til ifølge reglerne
  const tilladte = Regler.tilladteFlytninger[staldNavn] ?? [];

  const staldValg = tilladte.map(navn => `<option value="${navn}">${navn}</option>`).join("")
  + `<option value="${staldNavn}">${staldNavn} (skift sti) </option>`
=======
function flytPanel(so) {
>>>>>>> Stashed changes
  return `
  

  <div class="sti-panel" hidden>
  <h3> Flyt so ${so.id} til </h3>

  <div class="sti-felter">
    <label>Stald
      <select data-felt="stald">
        ${staldValg}
      </select>
    </label>
    <label>Sti
    <select data-felt="sti"></select>
    </label>
  </div>


  <div class="sti-felter">
    <button type="button" class="btn btn--primary"
      data-handling="bekræft" data-so-id="${so.id}">Flyt so</button>
         <button type="button" class="btn btn--annuller"
      data-handling="annuller">Annuller</button>
  </div>
  </div>
  `
} // 

// ---------------------------------------------------------------------
// soRække(so)
// Laver én række (<li>) for én so: id, navn, en Flyt-knap,
// en Afgang-knap og soens (skjulte) flytPanel.
//
// Parameter:
//   so - et so-objekt
//
// Returnerer: HTML som tekst.
//
<<<<<<< Updated upstream
// Vigtigt: Knapperne OG panelet ligger inde i den SAMME <li class="sti-so" data-stald="${staldNavn}" data-sti="${stiNr}">.
// Det er det, aktiverFlytKnapper bruger til at finde det rigtige panel,
// når man klikker på en Flyt-knap.
// ---------------------------------------------------------------------
export function soRække(so, staldNavn, stiNr) {
=======
// Vigtigt: Knapperne OG panelet ligger inde i den SAMME <li class="sti-so">.
// Det er det, aktiverFlytKnapper bruger til at finde det rigtige panel,
// når man klikker på en Flyt-knap.
// ---------------------------------------------------------------------
export function soRække(so) {
>>>>>>> Stashed changes
  return `
  <li class="sti-so" data-stald="${staldNavn}" data-sti="${stiNr}">
  <span class ="sti-so-navn"><strong>So ${so.id}</strong> ${so.navn ?? ""}</span>
  <button type = "button" class="btn btn--flyt"
          data-handling="flyt" data-so-id="${so.id}" aria-expanded="false"
          aria-label="Flyt so ${so.id}"> ⇄ Flyt</button>

  <button type = "button" class="btn btn--afgang"
        data-handling="afgang" data-so-id="${so.id}"
        aria-label="Afgang for so ${so.id}">Afgang</button>

        ${flytPanel(so, staldNavn)}
  </li>
  `;
}

// ---------------------------------------------------------------------
// stiKort(stald, stiNr, soer)
// Laver kortet for ÉN sti, fx "Sti L4": overskrift, antal søer,
// og en liste med de søer, der står i netop den sti.
//
// Parametre:
//   stald  - et stald-objekt, fx { navn: "løbestald", antalStier: 6, stiKapacitet: 4 }
//            (her bruges kun navn og stiKapacitet)
//   stiNr  - nummeret på stien, fx 4
//   soer   - listen med ALLE søer. Funktionen finder selv dem, der hører til stien.
//
// Returnerer: HTML som tekst.
// --------------------------------------------------------------------- 
<<<<<<< Updated upstream

// 1) Find søerne i netop denne sti.
//    En so tæller med, hvis den er aktiv OG står i denne stald OG i dette sti-nummer.
//    (Her sammenlignes der på stald og sti, ikke på id.)
=======

// 1) Find søerne i netop denne sti.
//    En so tæller med, hvis den er aktiv OG står i denne stald OG i dette sti-nummer.
//    (Her sammenlignes der på stald og sti, ikke på id.)
export function stiKort(stald, stiNr, soer) {
  const soerISti = soer.filter(so =>
    so.status === "aktiv" && so.stald === stald.navn && so.sti === stiNr
  );

  // Regn tal ud til overskriften.
  const antal = soerISti.length;
  const fuld = antal >= stald.stiKapacitet;

   // 3) Lav stiens navn: første bogstav i staldens navn + nummer.
  //    "løbestald" + 4  ->  "L4"
  const stiNavn = stald.navn[0].toUpperCase() + stiNr;
>>>>>>> Stashed changes

//---------------NEW VERSION------------------

//kortet for 1 sti. Sti kommer fra tilstand() og indeholder allerede sine søer
export function stiKort(staldNavn, sti){
  const fuld = sti.antal >= sti.kapacitet;

  //kort funktion som laver stiens navn: første bogstav i staldens navn + nummer.
  //fx "løbestald" + 4  ->  "L4"
  const stiNavn = staldNavn[0].toUpperCase() + sti.nr;
  return `
    <section class="sti-kort">
      <header class="sti-top">
        <h2>Sti ${stiNavn}</h2>
          <span class="${fuld ? "sti-fuld" : ""}">
            ${fuld ? "Fuld · " : ""}${sti.antal}/${sti.kapacitet}${fuld ? "" : " søer"}
          </span>
      </header> 
      ${sti.antal === 0 ? `<p>Ingen søer i stien</p>`: `<ul class="sti-liste">${sti.soer.map(so => soRække(so, staldNavn, sti.nr)).join("")}</ul>`}
  </section>
  `;
}
//-----------------------------------------------

//---------------OLD VERSION------------------
// export function stiKort(stald, stiNr, soer) {
//   const soerISti = soer.filter(so =>
//     so.status === "aktiv" && so.stald === stald.navn && so.sti === stiNr
//   );

//   // Regn tal ud til overskriften.
//   const antal = soerISti.length;
//   const fuld = antal >= stald.stiKapacitet;

//    // 3) Lav stiens navn: første bogstav i staldens navn + nummer.
//   //    "løbestald" + 4  ->  "L4"
//   const stiNavn = stald.navn[0].toUpperCase() + stiNr;

//   return `
//  <section class="sti-kort">
//     <header class="sti-top">
//       <h2>Sti ${stiNavn}</h2>
//       <span class="${fuld ? "sti-fuld" : ""}">
//         ${fuld ? "Fuld · " : ""}${antal}/${stald.stiKapacitet}${fuld ? "" : " søer"}
//       </span>
//     </header>
//     ${antal === 0
//       ? `<p>Ingen søer i stien</p>`
//       : `<ul class="sti-liste">${soerISti.map(soRække).join("")}</ul>`} 
//   </section>
// `
// }
//----------------------------------------------------------------------


//funktion som viser den valgte stald: finder den i tilstand() og tegner alle dens stier med stiKort(). samt staldens titler og undertitler.
export function visStald(tilstand, staldNavn) {
  const stald = tilstand.stalde.find(s => s.navn === staldNavn);

  document.querySelector("#stald-title").textContent =stald.navn;
  document.querySelector("#stald-undertitel").textContent = `${stald.antalStier} stier · ${stald.antalSoer}/${stald.kapacitet} søer`;

  document.querySelector("#sti-container").innerHTML = stald.stier.map(sti => stiKort(stald.navn, sti)).join("");
}


// 3 ÆNDRING
function udFyldStier(række, tilstand) {
  //Hvor står soen nu?
  const fraStald = række.dataset.stald;
  const fraSti = Number(række.dataset.sti);

  // Hvilken stald er valgt i dropdownen, og hvor skal stierne sættes ind?
  const valgtStald = række.querySelector('[data-felt="stald"]').value;
  const stiSelect = række.querySelector('[data-felt="sti"]');

  // Find den valgte stald i tilstand - den har allerede stier med antal og kapacitet
  const stald = tilstand.stalde.find(s => s.navn === valgtStald);

  stiSelect.innerHTML = stald.stier
  // Spring den sti over, som soen allerede står i
  .filter(sti => !(valgtStald === fraStald && sti.nr === fraSti))
  // Én <option> pr. sti, fx "F3 - 2 ledige"
  .map(sti => {
    const ledige = sti.kapacitet - sti.antal;
    const stiNavn = valgtStald[0].toUpperCase() + sti.nr;
    const fuld = ledige <=0;
    return `<option value="${sti.nr}" ${fuld ? "disabled" : ""}>
    ${stiNavn} - ${fuld ? "fuld" : ledige+ " ledige"}</option>`
  })
  .join("");

  const harPlads = stiSelect.querySelector("option:not(:disabled)") !== null;
  række.querySelector('[data-handling="bekræft"]').disabled = !harPlads;
}


//----------------------------------//
// 3 KODE SOM SKAL TILFØJES
export function aktiverFlytKnapper(container, hentTilstand) {
  container.addEventListener("click", (e) => {
    const knap = e.target.closest('[data-handling="flyt"], [data-handling="annuller"]')
    if (!knap) return;

    const række = knap.closest(".sti-so");
    const panel = række.querySelector(".sti-panel");
    const flytKnap = række.querySelector('[data-handling="flyt"]');

    if (knap.dataset.handling === "flyt") {
      panel.hidden = !panel.hidden;

      if (!panel.hidden) {
        udFyldStier(række, hentTilstand());
      }
    } else {
      panel.hidden = true;
      flytKnap.focus();
    }

    flytKnap.setAttribute("aria-expanded", String(!panel.hidden));
});

container.addEventListener("change", (e) => {
  if (!e.target.matches('[data-felt="stald"]')) return;

  const række = e.target.closest(".sti-so");
  udFyldStier(række, hentTilstand());
})

}
//----------------------------------//

//----------------------------------//
// KODE SOM SKAL TILFØJES
export function aktiverAfgangKnapper(container, vedAfgang) {
  container.addEventListener("click", (e) => {
    const knap = e.target.closest('[data-handling="afgang"]')
    if (!knap) return;

    const soId = Number(knap.dataset.soId)
    vedAfgang(soId)
  })
}
export function aktiverBekræftKnapper(container, vedFlyt) {
  container.addEventListener("click", (e) => {
    const knap = e.target.closest('[data-handling="bekræft"]');
    if (!knap) return;

    const række = knap.closest(".sti-so");
    const soId = Number(knap.dataset.soId);
    const stald = række.querySelector('[data-felt="stald"]').value;
    const sti = Number(række.querySelector('[data-felt="sti"]').value)

    vedFlyt(soId, stald, sti)
  });
}
//----------------------------------//