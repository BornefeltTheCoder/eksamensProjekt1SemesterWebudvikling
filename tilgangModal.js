// tilgangModal.js
// Viser modalen til at tilføje en ny so. Den gemmer ingenting selv, men sender
// den nye so videre til main.js, som sørger for at tilføje og gemme den.
//
// Afhænger af:
//   classes.js  - Regler (hvilke stalde nye søer må komme ind i)
//   index.html  - #tilgang-modal, #tilgang-form, #tilføj-so-knap og #tilgang-fejl
//
// Bruges af:
//   main.js     - aktiverTilgangModal

import { Regler } from "./classes.js";

// Gør "+ Tilføj so"-knappen klar. vedGem er main.js' funktion tilføjSo, 
// som returnerer { ok, grund }.
export function aktiverTilgangModal(vedGem, hentTilstand) {

    // Finder modalen og dens elementer. Mangler et af dem i HTML'en, stopper vi her,
    // så resten af siden stadig virker.
    const modal = document.querySelector("#tilgang-modal");
    const form = document.querySelector("#tilgang-form");
    const knap = document.querySelector("#tilføj-so-knap");
    const fejlTekst = document.querySelector("#tilgang-fejl");

    if (!modal || !form || !knap || !fejlTekst) {
        console.error("Modalen eller dens elementer mangler i HTML'en");
        return;
    }

    // Felterne i formularen, fundet ud fra deres name-attribut
    const staldSelect = form.elements.stald;
    const stiSelect = form.elements.sti;
    const datoFelt = form.elements.alder;


    // Fylder stald-dropdownen med de stalde, nye søer må komme ind i, og hvor mange
    // ledige pladser der er i hver. Bagefter udfyldes stierne for den valgte stald.
    function udfyldStalde() {
        const tilladte = hentTilstand().stalde.filter(s => Regler.tilladteTilgange.includes(s.navn));
       staldSelect.innerHTML = tilladte.map(s => `<option value="${s.navn}">${s.navn[0].toUpperCase() + s.navn.slice(1)} (${s.kapacitet - s.antalSoer} ledige)</option>`)
    .join("");
        udfyldStier();
    }

    // Fylder sti-dropdownen med stierne i den valgte stald, fx "G3 – 2 ledige".
    // Fulde stier får disabled, så de ikke kan vælges, og den første sti med plads vælges.
    function udfyldStier() {
        const stald = hentTilstand().stalde.find(s => s.navn === staldSelect.value);
        if (!stald) {
            stiSelect.innerHTML = "";
            return;
        }

        stiSelect.innerHTML = stald.stier.map(sti => {
            const ledige = sti.kapacitet - sti.antal;
            const stiNavn = stald.navn[0].toUpperCase() + sti.nr;
            const tekst = ledige === 0 ? "fuld" : `${ledige} ledige`;
            return `<option value="${sti.nr}" ${ledige === 0 ? "disabled" : ""}>${stiNavn} – ${tekst}</option>`;
        }).join("");

        const førsteLedige = [...stiSelect.options].find(option => !option.disabled);
        if (førsteLedige) {
            førsteLedige.selected = true;
        }
    }

    // Når man vælger en anden stald, udfyldes stierne igen
    staldSelect.addEventListener("change", udfyldStier);

    // Klik på "+ Tilføj so" åbner en tom modal. Felterne og fejlteksten nulstilles,
    // fødselsdatoen kan ikke sættes senere end i dag, og dropdownene fyldes med friske tal.
    knap.addEventListener("click", () => {
        form.reset();
        fejlTekst.textContent = "";
        datoFelt.max = new Date().toISOString().slice(0, 10);
        udfyldStalde();
        modal.showModal();
    });

    // Annuller lukker modalen uden at gemme noget
    form.querySelector(`[data-handling = "luk"]`).addEventListener("click", () => modal.close());

    // Når formularen sendes, stopper vi browserens normale afsendelse (som ville genindlæse siden)
    // og samler i stedet værdierne i et objekt. Id og sti laves om til tal, og objektet sendes til main.js.
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const nySo = {
            id: Number(form.elements.soID.value),
            alder: (form.elements.alder.value),
            stald: form.elements.stald.value,
            sti: Number(form.elements.sti.value)
        };

        // Modalen lukkes kun, hvis soen blev tilføjet. Ellers vises grunden i modalen,
        // så brugeren kan rette det.
        const resultat = await vedGem(nySo);
        if (resultat.ok) {
            modal.close();

        } else {
            fejlTekst.textContent = resultat.grund
        }
    });
}