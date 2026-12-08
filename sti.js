// Laver boksen hvor man vælger hvor soen skal flyttes hen.
// Boksen er skjult indtil man klikker på flyt.
function flytPanel(so) {
  return `

  <div class="sti-panel" hidden>
  <h3> Flyt so ${so.id} til </h3>

  <div class="sti-felter">
    <label>Stald
      <select data-felt="stald">
        <option>Drægtighedsstald</option>
      </select>
    </label>
    <label>Sti
    <select data-felt="sti">
      <option>D5 - 3 ledige</option>
      <option>D6 - 2 ledige</option>
    </select>
    </label>
  </div>

  <div class="sti-felter">
    <button type="button" class="sti-knap sti-knap-bekræft"
      data-handling="bekræft" data-so-id="${so.id}">Flyt so</button>
         <button type="button" class="sti-knap"
      data-handling="annuller">Annuller</button>
  </div>
  </div>
  `
}


// Viser information omkring soen, som navn og id. Og afgang / flyt knap.
export function soRække(so) {
  return `
  <li class="sti-so">
  <span class ="sti-so-navn"><strong>So ${so.id}</strong> ${so.navn ?? ""}</span>
  <button type = "button" class="sti-knap sti-knap-flyt"
          data-handling="flyt" data-so-id="${so.id}" aria-expanded="false"
          aria-label="Flyt so ${so.id}"> ⇄ Flyt</button>
  <button type = "button" class="sti-knap sti-knap-afgang"
        data-handling="afgang" data-so-id="${so.id}"
        aria-label="Afgang for so ${so.id}">Afgang</button>

        ${flytPanel(so)}
  </li>
  `;
}

// Laver kortet for en sti fx. "Sti L4"
export function stiKort(stald, stiNr, soer) {
  const soerISti = soer.filter(so =>
    so.status === "aktiv" && so.stald === stald.navn && so.sti === stiNr
  );

  const antal = soerISti.length;
  const fuld = antal >= stald.stiKapacitet;
  const stiNavn = stald.navn[0].toUpperCase() + stiNr;

  return `
 <section class="sti-kort">
    <header class="sti-top">
      <h2>Sti ${stiNavn}</h2>
      <span class="${fuld ? "sti-fuld" : ""}">
        ${fuld ? "Fuld · " : ""}${antal}/${stald.stiKapacitet}${fuld ? "" : " søer"}
      </span>
    </header>
    ${antal === 0
      ? `<p>Ingen søer i stien</p>`
      : `<ul class="sti-liste">${soerISti.map(soRække).join("")}</ul>`} 
  </section>
`
}

// Åbner og lukker boksen når man klikker på flyt
export function aktiverFlytKnapper(container) {
  container.addEventListener("click", (event) => {
    const knap = event.target.closest('[data-handling="flyt"]')
    if (!knap) return;

    const panel = knap.closest(".sti-so").querySelector(".sti-panel");
    panel.hidden = !panel.hidden;
    knap.setAttribute("aria-expanded", String(!panel.hidden));
  })
}