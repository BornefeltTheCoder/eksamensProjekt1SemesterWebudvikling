// Tegner stierne og søerne i den valgte stald og gør knapperne ved hver so klikbare
// (Flyt, Annuller, Flyt so og Afgang).
// Filen gemmer ingen data selv. Den får farmens tilstand fra main.js og laver HTML ud fra den.
//
// Opbygning, fra mindst til størst:
//   flytPanel  - boksen, hvor man vælger, hvor soen skal flyttes hen
//   soRække    - én so i listen med Flyt- og Afgang-knap og sit flytPanel
//   stiKort    - ét kort for én sti, fx "Sti L4", med alle søerne i stien
//   visStald   - alle stierne i den valgte stald
//
// Afhænger af:
//   classes.js  - Regler (hvilke stalde en so må flytte til)
//   index.html  - #stald-title, #stald-undertitel og #sti-container
//
// Bruges af:
//   main.js     - visStald, aktiverFlytKnapper, aktiverAfgangKnapper, aktiverBekræftKnapper

import { Regler } from "./classes.js";

// ---------- FLYTPANEL ----------
// Laver boksen, hvor man vælger, hvor soen skal flyttes hen. Boksen starter skjult
// (hidden) og vises først, når man klikker på "Flyt".
// Stald-dropdownen viser de stalde, soen må flytte til ifølge reglerne, plus den stald,
// den står i nu, så man også kan skifte sti i samme stald.
// Sti-dropdownen er tom her. Den udfyldes først, når panelet åbnes (se udfyldStier).

function flytPanel(so, staldNavn) {
  const tilladte = Regler.tilladteFlytninger[staldNavn] ?? [];

const staldValg = tilladte.map(navn => `<option value="${navn}">${navn[0].toUpperCase() + navn.slice(1)}</option>`).join("")
  + `<option value="${staldNavn}">${staldNavn[0].toUpperCase() + staldNavn.slice(1)} (skift sti)</option>`;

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
}

// ---------- SO-RÆKKE ----------
// Laver én række for én so med Flyt-knap, Afgang-knap og soens skjulte flytPanel.
// Rækken får data-stald og data-sti, så vi senere kan se, hvor soen står nu.
// Knapperne og panelet ligger i den samme <li>, så når der klikkes på en knap,
// kan vi finde det rigtige panel ved at gå op til rækken.
export function soRække(so, staldNavn, stiNr) {
  return `
  <li class="sti-so" data-stald="${staldNavn}" data-sti="${stiNr}">
  <span class ="sti-so-navn"><strong>So ${so.id}</strong> ${so.navn ?? ""}</span>
  <button type = "button" class="btn btn--flyt"
          data-handling="flyt" data-so-id="${so.id}" aria-expanded="false"
          aria-label="Flyt so ${so.id}"> ⇄ Flyt</button>

  <button type = "button" class="btn btn--afgang"
        data-handling="afgang" data-so-id="${so.id}"
        aria-label="Afgang for so ${so.id}">⊗ Afgang</button>

        ${flytPanel(so, staldNavn)}
  </li>
  `;
}

// ---------- STI-KORT ----------
// Laver kortet for én sti med overskrift, antal søer og en række for hver so.
// Stien kommer fra farm.tilstand() og har allerede sine søer, antal og kapacitet.
// Stiens navn er første bogstav i staldens navn + nummeret, fx "løbestald" + 4 bliver "L4".
// Er stien fuld, får tallet klassen sti-fuld og teksten "Fuld", og er den tom,
// står der "Ingen søer i stien" i stedet for en liste.

export function stiKort(staldNavn, sti) {
  const fuld = sti.antal >= sti.kapacitet;

  const stiNavn = staldNavn[0].toUpperCase() + sti.nr;
  return `
    <section class="sti-kort">
      <header class="sti-top">
        <h2>Sti ${stiNavn}</h2>
          <span class="${fuld ? "sti-fuld" : ""}">
            ${fuld ? "Fuld · " : ""}${sti.antal}/${sti.kapacitet}${fuld ? "" : " søer"}
          </span>
      </header> 
      ${sti.antal === 0 ? `<p>Ingen søer i stien</p>` : `<ul class="sti-liste">${sti.soer.map(so => soRække(so, staldNavn, sti.nr)).join("")}</ul>`}
  </section>
  `;
}

// ---------- VIS STALD ----------
// Finder den valgte stald i tilstanden, skriver dens navn og nøgletal i headeren
// og tegner alle dens stier i #sti-container.
// Hele indholdet erstattes hver gang, så siden altid viser farmens nyeste tilstand.
export function visStald(tilstand, staldNavn) {
  const stald = tilstand.stalde.find(s => s.navn === staldNavn);

  document.querySelector("#stald-title").textContent = stald.navn;
  document.querySelector("#stald-undertitel").textContent = `${stald.antalStier} stier · ${stald.antalSoer}/${stald.kapacitet} søer`;

  document.querySelector("#sti-container").innerHTML = stald.stier.map(sti => stiKort(stald.navn, sti)).join("");
}


// ---------- UDFYLD STIER ----------
// Fylder sti-dropdownen i et flytPanel ud fra den stald, der er valgt i stald-dropdownen.
// Den kaldes, når panelet åbnes, og igen hver gang man vælger en anden stald.

function udFyldStier(række, tilstand) {

  // Henter, hvor soen står nu, fra rækkens data-attributter.
  // dataset giver altid tekst, så stiens nummer laves om til et tal.  
  const fraStald = række.dataset.stald;
  const fraSti = Number(række.dataset.sti);

  // Henter den stald, der er valgt i dropdownen, og finder den i tilstanden,
  // hvor den allerede har sine stier med antal og kapacitet
  const valgtStald = række.querySelector('[data-felt="stald"]').value;
  const stiSelect = række.querySelector('[data-felt="sti"]');
  const stald = tilstand.stalde.find(s => s.navn === valgtStald);

  // Laver én <option> pr. sti, fx "F3 - 2 ledige". Den sti, soen allerede står i,
  // springes over. Fulde stier får disabled, så de står grå og ikke kan vælges.
  stiSelect.innerHTML = stald.stier
    .filter(sti => !(valgtStald === fraStald && sti.nr === fraSti))
    .map(sti => {
      const ledige = sti.kapacitet - sti.antal;
      const stiNavn = valgtStald[0].toUpperCase() + sti.nr;
      const fuld = ledige <= 0;
      return `<option value="${sti.nr}" ${fuld ? "disabled" : ""}>
    ${stiNavn} - ${fuld ? "fuld" : ledige + " ledige"}</option>`
    })
    .join("");

  // Leder efter en sti, der ikke er disabled. Findes der ingen, er alle stierne fulde,
  // og så bliver "Flyt so"-knappen deaktiveret.
  const harPlads = stiSelect.querySelector("option:not(:disabled)") !== null;
  række.querySelector('[data-handling="bekræft"]').disabled = !harPlads;
}


// ---------- FLYT OG ANNULLER ----------
// Gør "Flyt" og "Annuller" klikbare og opdaterer stierne, når man skifter stald.
// Lytterne sidder på containeren og ikke på hver knap, fordi stierne tegnes forfra
// med innerHTML. Knapperne bliver skiftet ud, men containeren bliver stående.
// hentTilstand er en funktion fra main.js, der giver farmens nyeste tilstand,
// så de ledige pladser altid passer.

export function aktiverFlytKnapper(container, hentTilstand) {

  // Ved klik finder vi først ud af, om det var Flyt eller Annuller, og derefter
  // den række, knappen ligger i, med dens panel og Flyt-knap.
  // Flyt åbner eller lukker panelet og udfylder stierne, når det åbnes.
  // Annuller lukker altid panelet og giver fokus tilbage til Flyt-knappen.
  // Til sidst sættes aria-expanded, så skærmlæsere og CSS'en ved, om panelet er åbent.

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

  // Når man vælger en anden stald i dropdownen, udfyldes stierne igen for den nye stald.
  // Dropdowns sender et "change"-event og ikke et "click".
  container.addEventListener("change", (e) => {
    if (!e.target.matches('[data-felt="stald"]')) return;

    const række = e.target.closest(".sti-so");
    udFyldStier(række, hentTilstand());
  })

}

// ---------- AFGANG ----------
// Gør "Afgang"-knapperne klikbare. Ved klik sendes soens id videre til main.js (vedAfgang),
// som sørger for at slette soen. data-so-id er tekst, så den laves om til et tal.
export function aktiverAfgangKnapper(container, vedAfgang) {
  container.addEventListener("click", (e) => {
    const knap = e.target.closest('[data-handling="afgang"]')
    if (!knap) return;

    const soId = Number(knap.dataset.soId)
    vedAfgang(soId)
  })
}

// ---------- FLYT SO ----------
// Gør "Flyt so"-knapperne i flytPanelet klikbare. Ved klik henter vi soens id og den stald
// og sti, der er valgt i dropdownene, og sender dem videre til main.js (vedFlyt),
// som sørger for at flytte soen.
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