// Farm står for at holde styr på staldene og søerne. 
// Den holder styr på hvor mange søer der er i hver stald og sti, samt farmens samlede nøgletal. 
// Den har ingen UI, men bruges af main.js til at opdatere UI'et.

import {Farm, Stald, So} from "./classes.js";

let data;

// try/catch statement hvis filen ikke kan hentes eller ikke er gyldig JSON, 
// fortsætter vi med en tom farm, så appen ikke går ned, fejl skrives i consol 
try {

// Henter JSON-filen, await får alle filer, der importerer farm til at vente, til dataene er klar. 
const hentData = await fetch("./farm-data.json", {cache: "no-store"}); //cache: "no-store" sikre at nye soer kommer med efter genindlæsningen.

if (!hentData.ok){
    throw new Error(`Kunne ikke hente farm-data.json: (status ${hentData.status})`);
}
//.json() laver teksten om til et JS-objekt. Den returnerer et promise, så vi venter med await.
data = await hentData.json();

} catch(fejl) {
    console.error("Fejl ved hentning af farm-data.json", fejl);
    data = {stalde: [], soer: []}; //Hvis der er fejl, opretter vi en tom farm, så applikationen ikke crasher.
}

// Laver de almindelige JSON-objekter om til instanser af klasserne i classes.js.
// Felterne i JSON-filen hedder det samme som parametrene i Stald og So.
const stalde = data.stalde.map(stald => new Stald(stald.navn, stald.antalStier, stald.stiKapacitet));
const soer = data.soer.map(so => new So(so.id, so.alder, so.stald, so.sti));

// Opretter farmen én gang. Alle filer, der importerer farm, får den samme farm.
export const farm = new Farm(stalde, soer);

