//Viser Modal til at tilføje en ny so, Den gemmer ingenting selv men giver main.js besked

import { Regler } from "./classes.js";

// Gør "+ Tilføj so"-knappen klar. vedGem er main.js' funktion tilføjSo, som returnerer { ok, grund }.
export function aktiverTilgangModal(vedGem, hentTilstand) {
    const modal = document.querySelector("#tilgang-modal");
    const form = document.querySelector("#tilgang-form");
    const knap = document.querySelector("#tilføj-so-knap");
    const fejlTekst = document.querySelector("#tilgang-fejl");

    if (!modal || !form || !knap || !fejlTekst) {
        console.error("Modalen eller dens elementer mangler i HTML'en");
        return;
    }

    const staldSelect = form.elements.stald;
    const stiSelect = form.elements.sti;
    const datoFelt = form.elements.alder;

    function udfyldStalde(){
        const tilladte = hentTilstand().stalde.filter(s => Regler.tilladteTilgange.includes(s.navn));
        staldSelect.innerHTML = tilladte.map(s => `<option value="${s.navn}">${s.navn} (${s.kapacitet - s.antalSoer} ledige)</option>`)
        .join("");
        udfyldStier();
    }

    function udfyldStier(){
        const stald = hentTilstand().stalde.find(s => s.navn === staldSelect.value);
        if(!stald){
            stiSelect.innerHTML = "";
            return;
        }

        stiSelect.innerHTML = stald.stier.map(sti =>{
            const ledige = sti.kapacitet - sti.antal;
            const stiNavn = stald.navn[0].toUpperCase() + sti.nr;
            const tekst = ledige === 0 ? "fuld" : `${ledige} ledige`;
            return `<option value="${sti.nr}" ${ledige === 0 ? "disabled" : ""}>${stiNavn} – ${tekst}</option>`;
        }).join("");

        const førsteLedige = [...stiSelect.options].find(option => !option.disabled);
        if(førsteLedige) {
            førsteLedige.selected = true;
        }
    }

    staldSelect.addEventListener("change", udfyldStier);

   //Event listener som lytter efter om der er blevet klikket på tilføj so knappen. den åbner så en ny clean modal.
    knap.addEventListener("click", ()=> {
        form.reset();
        fejlTekst.textContent="";
        datoFelt.max = new Date().toISOString().slice(0, 10);
        udfyldStalde();
        modal.showModal();
    });


     //lukker modalen uden at gemme ændringer
    form.querySelector(`[data-handling = "luk"]`).addEventListener("click", () => modal.close());

    

    //sender en formular, når dette sker laves værdierne om til tal og sendes til main.js
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const nySo = {
            id: Number(form.elements.soID.value),
            alder: (form.elements.alder.value),
            stald:form.elements.stald.value,
            sti: Number(form.elements.sti.value)
        };

        //lukker kun modalen, hvis soen er blevet tilføjet, ellers vises grunden til at det ikke lykkes i modalen.
        const resultat = await vedGem(nySo);
        if(resultat.ok) {
            modal.close();

        } else {
            fejlTekst.textContent = resultat.grund
        }
    });  
}