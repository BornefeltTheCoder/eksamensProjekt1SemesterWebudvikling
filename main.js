// Samlingspunktet og den eneste JavaScript-fil, index.html indlæser som modul.
// Den ved, hvilken stald der er valgt, og tegner siden igen efter hver ændring.

// Sådan hænger det sammen:
//   Visningsfilerne (sideBar.js, sti.js, tilgangModal.js) melder til main.js, når brugeren gør noget.
//   main.js beder serveren og farmen om at udføre ændringen.
//   Til sidst tegner opdaterUI() siden igen.

// Afhænger af:
//   farm.js         - farmen med stalde og søer
//   sideBar.js      - visSidebar
//   sti.js          - visStald og knapperne til flyt og afgang
//   tilgangModal.js - modalen til at tilføje en ny so
//   soInfoModal.js  - modalen med info om en so (kører af sig selv, når den importeres)
//   index.html      - #sti-container og #status-tekst
//   server.js       - POST /tilgang, DELETE /soer/:id, PUT /soer/:id
//
// Bruges af:
// index.html      - <script type="module" src="main.js">

import { farm } from "./farm.js";
import { visSidebar } from "./sideBar.js";
import { visStald, aktiverFlytKnapper, aktiverAfgangKnapper, aktiverBekræftKnapper } from "./sti.js";
import { aktiverTilgangModal } from "./tilgangModal.js";
import "./soInfoModal.js";

// Den aktive stald som brugeren har valgt i sidebaren. Vi starter med den første stald i stald arrayet.
// Ændres af vælgStald og tilføjSo
// Er farmen tom, er der ingen stald at vise, og så bliver den null.
let aktivStald = farm.stalde.length > 0 ? farm.stalde[0].navn : null;

// Henter farmens nyeste tilstand og tegner både sidebaren og den valgte stald igen (opdaterer UI)-
// Debn kaldes ved når siden starter (nederest i filen) og når der foretages ændringer (flytning af soer, tilføjelse af soer osv.)
function opdaterUI() {
    const tilstand = farm.tilstand();
    visSidebar(tilstand, aktivStald, vælgStald);
    visStald(tilstand, aktivStald);
}

// Funktionen gemmer den valgte stald og opdaterer siden.
// Kaldes ikke herfra men af sideBar.js (vedKlik), når brugeren klikker på en stald.
function vælgStald(staldNavn) {
    aktivStald = staldNavn;
    opdaterUI();
}

// ---------- TILGANG ----------
// Tilføjer en ny so. Den kaldes af tilgangModal.js, når brugeren trykker "Tilføj so" i modalen,
// og resultatet sendes tilbage, så modalen kan vise en fejl eller lukke.
async function tilføjSo(nySo) {

    // Farmen i browseren tjekker reglerne (classes.js -> farm.tilgang()). Er de ikke overholdt, sender vi
    // grunden tilbage til modalen og kontakter slet ikke serveren.
    const resultat = farm.tilgang(nySo.id, nySo.alder, nySo.stald, nySo.sti);

    //Reglerne blev ikke overholdt: Grunden sendes tilbage til modalen og serveren kontaktes ikke.
    if (!resultat.ok) {
        return resultat;
    }

    // Soen sendes til serveren, som gemmer den i farm-data.json.
    // POST betyder, at vi opretter noget nyt, og objektet laves om til JSON-tekst.
    try {
        const svar = await fetch("/tilgang", {
            method: "POST",                               //POST = vi sender data
            headers: { "Content-Type": "application/json" },//Fortæller serveren, at det er JSON data
            body: JSON.stringify(nySo)                    //Objektet laves om til tekst. 
        });

        // Svarer serveren med en fejl, kaster vi den videre, så vi ender i catch nedenfor
        const svarData = await svar.json();
        if (!svar.ok) {
            throw new Error(svarData.grund ?? "ukendt fejl fra serveren");
        }
        visStatus(resultat);

    } catch (fejl) {
        // Soen står nu på siden, men er ikke gemt i filen, så den forsvinder ved genindlæsning.
        // Det fortæller vi brugeren i statusstriben.        console.error("kunne ikke gemme soen:", fejl);
        visStatus({ ok: false, grund: `so ${nySo.id} er tilføjet, men kunne ikke gemmes i filen` });
    }

    // Skifter til den stald, soen kom ind i, og tegner siden igen
    aktivStald = nySo.stald;
    opdaterUI();
    return resultat;
}

// Skriver farmens besked (ved success) eller grund (ved fejl) i statusstriben.
//kaldes fra tilføjSo()
function visStatus(resultat) {
    const tekst = document.querySelector("#status-tekst");
    if (!tekst) return;
    tekst.textContent = resultat.ok ? `✓ ${resultat.besked}` : `✗ ${resultat.grund}`;

    // Blikfang: genstart puls-animationen hver gang striben opdateres
    const bar = document.querySelector(".status-bar");
    bar.classList.remove("opdateret");
    void bar.offsetWidth;   // tvinger browseren til at registrere fjernelsen
    bar.classList.add("opdateret");
}

// ---------- AFGANG ---------- //

// ---------- AFGANG del 1: bekræftelsesdialog ----------
const afgangDialog = document.querySelector("#afgang-dialog");
let valgtSoId = null;

// Kaldes, når brugeren trykker "Afgang". Spørger kun, sletter ikke endnu.
function bekraeftAfgang(soId) {
    valgtSoId = soId;
    document.querySelector("#afgang-titel").textContent = `Registrer afgang for so ${soId}?`;
    afgangDialog.showModal();
}

// Annuller: luk dialogen, intet slettes
document.querySelector("#afgang-annuller").addEventListener("click", () => {
    afgangDialog.close();
    valgtSoId = null;
});

// Bekræft: luk dialogen, og kør den eksisterende sletning
document.querySelector("#afgang-ok").addEventListener("click", () => {
    afgangDialog.close();
    registrerAfgang(valgtSoId);
    valgtSoId = null;
});

// ---- afgang del 2: egentlig sletning ---- // 
// Sletter en so. Den kaldes, når brugeren har bekræftet i dialogen.
// Serveren sletter først soen i filen, og kun hvis det lykkes, slettes den også i browseren.
async function registrerAfgang(soId) {
    try {
        const svar = await fetch("/soer/" + soId, { method: "DELETE" })
        const data = await svar.json();

        // Serveren sagde nej (fx hvis soen ikke findes), så vi ændrer ingenting
        if (!svar.ok) {
            visStatus({ ok: false, grund: data.besked})
            return;
        }

        // Soen er slettet på serveren, så den slettes også i browserens farm, og siden tegnes igen
        const resultat = farm.afgang(soId)
        visStatus(resultat)
        opdaterUI();

    } catch (error) {
        // Vi ender her, hvis serveren slet ikke svarede, fx fordi den ikke kører
        visStatus({ ok: false, grund: "Kunne ikke kontakte serveren"})
    }
}

// ---------- FLYT ----------
// Flytter en so til en ny stald og/eller sti. Den kaldes af sti.js, når brugeren trykker "Flyt so".
// Serveren flytter først soen i filen, og kun hvis det lykkes, flyttes den også i browseren.
// Så viser siden aldrig noget, der ikke er gemt.
async function registrerFlyt(soId, stald, sti) {
    try {
        // PUT betyder, at vi opdaterer en so, der allerede findes.
        // Id'et står i adressen, og den nye placering sendes som JSON.
        const svar = await fetch("/soer/" + soId, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ stald: stald, sti: sti })
        });
        const data = await svar.json();

        // Serveren afviste flytningen (fx fordi stien er fuld), så grunden vises i statusstriben
        if (!svar.ok) {
            visStatus({ ok: false, grund: data.besked });
            return;
        }

        // Flytningen er gemt, så soen flyttes også i browserens farm.
        // farm.flyt giver en besked som "So 1015 flyttet fra ... til ...", der vises i statusstriben.
        const resultat = farm.flyt(soId, stald, sti);
        visStatus(resultat);
        opdaterUI();

    } catch (error) {
        // Vi ender her, hvis serveren slet ikke svarede, fx fordi den ikke kører
        visStatus({ ok: false, grund: "Kunne ikke kontakte serveren" });
    }
}

// ---------- START ----------
// Kobler knapperne og modalen til funktionerne ovenfor og tegner siden første gang.
// Flyt-knapperne og tilgang-modalen får en funktion, der henter farmens nyeste tilstand,
// så de altid viser de rigtige ledige pladser, også efter en ændring.
aktiverFlytKnapper(document.querySelector("#sti-container"), () => farm.tilstand());
aktiverTilgangModal(tilføjSo, () => farm.tilstand());
aktiverAfgangKnapper(document.querySelector("#sti-container"), bekraeftAfgang);
aktiverBekræftKnapper(document.querySelector("#sti-container"), registrerFlyt);
opdaterUI();