// Samlingspunktet. Den eneste fil, index.html indlæser direkte.
// Ved hvilken stald der er valgt, og opdaterer hele siden efter ændringer.

//sådan kører det
//   visningsfilerne (sideBar.js, sti.js, tilgangModal.js) MELDER til main, når brugeren gør noget,
//   main.js STYRER (beder farmen og serveren om at gøre det),
//   og opdaterUI() tegner siden igen.

import { farm } from "./farm.js";
import { visSidebar } from "./sideBar.js";
import { visStald, aktiverFlytKnapper, aktiverAfgangKnapper, aktiverBekræftKnapper } from "./sti.js";
import { aktiverTilgangModal } from "./tilgangModal.js";
import "./soInfoModal.js";

// Den aktive stald som brugeren har valgt i sidebaren. Vi starter med den første stald i stald arrayet.
//ændres af vælgStald og tilføjSo
let aktivStald = farm.stalde.length > 0 ? farm.stalde[0].navn : null;

//henter farmens nyeste tilstand og tegner både sidebaren og den valgte stald igen (opdaterer UI)
//kaldes ved start (nederest i filen) og når der foretages ændringer (flytning af soer, tilføjelse af soer osv.)
function opdaterUI() {
    const tilstand = farm.tilstand();
    visSidebar(tilstand, aktivStald, vælgStald);
    visStald(tilstand, aktivStald);
}

//funktion gemmer den valgte stald og opdatere siden
//kaldes ikke herfra men af sideBar.js (vedKlik), når brugeren klikker på en stald.
function vælgStald(staldNavn) {
    aktivStald = staldNavn;
    opdaterUI();
}

//funktion til at tilføje en ny so, farmen tjekker reglerne og serveren gemmer soen i farm-data.json.
//Funktionen kaldes af tilgangsModal.js (vedGem) når brugeren trykker "tilføj so" i modalen.
async function tilføjSo(nySo) {
    //farmen i browseren tjekker reglerne (classes.js -> farm.tilgang())
    const resultat = farm.tilgang(nySo.id, nySo.alder, nySo.stald, nySo.sti);

    //Reglerne blev ikke overhold: grunden sendes tilbage til modalen og serveren kontaktes ikke.
    if(!resultat.ok){
        return resultat;
    }
    //serveren gemmer soen (server.js -> blokken "/tilgang")
    try{
         const svar = await fetch("/tilgang", {
            method: "POST",                               //POST = vi sender data
            headers: {"Content-Type": "application/json"},//Fortæller serveren, at det er JSON data
            body: JSON.stringify(nySo)                    //Objektet laves om til tekst. 
        });

        //Serveren svare med JSON: { ok, besked } eller { ok, grund }
        const svarData = await svar.json();
        if(!svar.ok){
            throw new Error(svarData.grund ?? "ukendt fejl fra serveren");
        }
        visStatus(resultat);

    } catch(fejl) {
        // ved denne fejl står soen på siden, men er ikke gemt i filen. Den forsvinder ved genindlæsning.
        console.error("kunne ikke gemme soen:", fejl);
        visStatus({ok: false, grund: `so ${nySo.id} er tilføjet, men kunne ikke gemmes i filen`});
    }

    //Skifter til stalden, hvor soen kom ind og tegner siden igen
    aktivStald = nySo.stald;
    opdaterUI();
    return resultat;
}

//skriver farmens besked (ved success) eller grund (ved fejl) i statusstriben.
//kaldes fra tilføjSo() 
function visStatus(resultat){
    const tekst = document.querySelector("#status-tekst");
    if(!tekst) return;
    tekst.textContent = resultat.ok ? `✓ ${resultat.besked}` : `✗ ${resultat.grund}`;
}

//----------------------------------//
// KODE SOM SKAL TILFØJES
async function registrerAfgang(soId) {
    try {
        const svar = await fetch("/soer/" + soId, {method: "DELETE"})
        const data = await svar.json();
    

    if (!svar.ok) {
        console.log(data.besked);
        return;
    }

    farm.afgang(soId)
    console.log(data.besked)
    opdaterUI();
} catch (error) {
    console.error("Kunne ikke kontakte serveren", error)
}
}
//----------------------------------//


// FLYT: flytter soen på serveren, og kun hvis det lykkes, i browseren
async function registrerFlyt(soId, stald, sti) {
    try {
        const svar = await fetch("/soer/" + soId, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ stald: stald, sti: sti })
        });
        const data = await svar.json();

        if (!svar.ok) {
            visStatus({ ok: false, grund: data.besked });
            return;
        }

        const resultat = farm.flyt(soId, stald, sti);
        visStatus(resultat);
        opdaterUI();

    } catch (error) {
        visStatus({ ok: false, grund: "Kunne ikke kontakte serveren" });
    }
}

aktiverFlytKnapper(document.querySelector("#sti-container"), () => farm.tilstand());
aktiverTilgangModal(tilføjSo, () => farm.tilstand());
aktiverAfgangKnapper(document.querySelector("#sti-container"), registrerAfgang);
aktiverBekræftKnapper(document.querySelector("#sti-container"), registrerFlyt);
opdaterUI();