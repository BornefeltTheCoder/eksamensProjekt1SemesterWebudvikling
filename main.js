//Main er tænkt som et samlingspunkt som importerer de andre moduler og kalder funktioner i dem. 
// Det er her vi holder styr på hvilken stald der er aktiv, og opdaterer UI'et når der sker ændringer.

import { farm } from "./farm.js";
import { visSidebar } from "./sideBar.js";
import { visStald, aktiverFlytKnapper, aktiverAfgangKnapper } from "./sti.js";

// Den aktive stald er den, som brugeren har valgt i sidebaren. Vi starter med den første stald i stald arrayet.
let aktivStald = farm.stalde[0].navn; 

//henter farmens nyeste tilstand og tegner både sidebaren og den valgtestald igen (opdaterer UI)
//kaldes ved start og når der foretages ændringer (flytning af soer, tilføjelse af soer osv.)
function opdaterUI() {
    const tilstand = farm.tilstand();
    visSidebar(tilstand, aktivStald, vælgStald);
    visStald(tilstand, aktivStald);
}

//funktion som kaldes når brugeren klikker på en stald i sidebaren. Den sætter den aktive stald og opdaterer UI.
function vælgStald(staldNavn) {
    aktivStald = staldNavn;
    opdaterUI();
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

function visBesked(tekst) {
    document.querySelector("#status-besked").textContent = tekst;
}

// 3 Nye linjer
async function registrerFlyt(soId, stald, sti) {
    try {
        const svar = await fetch("/soer/" + soId, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({stald: stald, sti: sti})
});
const data = await svar.json();

if (!svar.ok) {
    visBesked(data.besked) // true
    return;
}

farm.flyt(soId, stald, sti)
visBesked("✓ " + data.besked);
opdaterUI();

} catch (error) {
    visBesked("Kunne ikke kontakte serveren") //true
}
}

// 3 KODE SOM SKAL TILFØJES
aktiverFlytKnapper(document.querySelector("#sti-container"), () => farm.tilstand());
aktiverAfgangKnapper(document.querySelector("#sti-container"), registrerAfgang)
aktiverBekræftKnapper(document.querySelector("#sti-container"), registrerFlyt);
opdaterUI();