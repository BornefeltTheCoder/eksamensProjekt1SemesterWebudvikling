function flytPanel(so, staldNavn) {
  // De  stalde soen må flytte til ifølge reglerne
  const tilladte = Regler.tilladteFlytninger[staldNavn] ?? [];

  const staldValg = tilladte.map(navn => `<option value="${navn}">${navn}</option>`).join("")
  + `<option value="${staldNavn}">${staldNavn} (skift sti) </option>`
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