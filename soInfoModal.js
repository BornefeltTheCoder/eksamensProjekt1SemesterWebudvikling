import { farm } from "./farm.js";       // den samme farm som resten af appen bruger

// ---------- Opret selve modalen (index.html røres ikke) ----------
// Markup'en er fast tekst uden brugerdata, så innerHTML er sikkert her.
// Selve indholdet sættes senere med textContent.
const dialog = document.createElement("dialog");
dialog.id = "so-info-modal";
dialog.innerHTML = `
  <div class="so-info-indhold">
    <button type="button" class="so-info-luk" aria-label="Luk">✕</button>
    <h2 id="so-info-titel"></h2>
    <dl class="so-info-liste" id="so-info-liste"></dl>
  </div>
`;
document.body.appendChild(dialog);

const titel = dialog.querySelector("#so-info-titel");
const liste = dialog.querySelector("#so-info-liste");

// Krydset lukker modalen
dialog.querySelector(".so-info-luk").addEventListener("click", () => dialog.close());

// ---------- Vis info om én so ----------
function visSoInfo(soId) {
  // Vi slår soen op direkte i farm.soer, så vi får ALLE felter
  // (inkl. fødselsdatoen), uanset hvad farm.soInfo() returnerer.
  const so = farm.soer.find(s => s.id === soId);
  if (!so) return;

  const stald = farm.stalde.find(s => s.navn === so.stald);

  // Antal søer i stien lige nu (samme optælling som Regler.erFuld)
  const antalISti = farm.soer.filter(s => s.stald === so.stald && s.sti === so.sti).length;
  const kapacitet = stald ? stald.stiKapacitet : "?";

  // Stiens navn som i resten af UI'et: "løbestald" + 4 -> "L4"
  const stiNavn = so.stald[0].toUpperCase() + so.sti;

  // Rækkerne i modalen: [label, værdi]
  const raekker = [
    ["Øremærke (ID)", String(so.id)],
    ["Fødselsdato", so.alder],     
    ["Alder", `${so.alderIMaaneder()} måneder`],
    ["Stald", so.stald],
    ["Sti", stiNavn],
    ["Kapacitet i stien", `${antalISti}/${kapacitet} søer`]
  ];

  // Ryd gammelt indhold, og byg listen op igen
  titel.textContent = `So ${so.id}`;
  liste.replaceChildren();
  for (const [label, vaerdi] of raekker) {
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = label;     // textContent, ikke innerHTML: ingen risiko for indsat HTML
    dd.textContent = vaerdi;
    liste.append(dt, dd);
  }

  dialog.showModal();           // åbner med baggrundsslør, ligesom login-modalen
}

// ---------- Gør søerne klikbare ----------

// Vi lytter på containeren (ikke på hver so), fordi stierne tegnes forfra
// med innerHTML hver gang UI'et opdateres. Containeren består, rækkerne gør ikke.
const container = document.querySelector("#sti-container");

if (container) {
  container.addEventListener("click", (event) => {
    // Klik på Flyt/Afgang eller i flyt-panelet (dropdowns) skal ikke åbne modalen
    if (event.target.closest("button, .sti-panel")) return;

    // Find rækken (<li class="sti-so">), der blev klikket i
    const raekke = event.target.closest(".sti-so");
    if (!raekke) return;

    // Rækkens knapper har data-so-id. Vi bruger det, så sti.js ikke skal ændres.
    const idElement = raekke.querySelector("[data-so-id]");
    if (!idElement) return;

    // dataset giver altid tekst, så vi laver det om til tal (id'er er tal i farm.soer)
    visSoInfo(Number(idElement.dataset.soId));
  });
}