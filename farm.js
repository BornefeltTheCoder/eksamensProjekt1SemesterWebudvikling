//farm står for at holde styr på staldene og søerne. Den holder styr på hvor mange søer der er i hver stald og sti, samt farmens samlede nøgletal. Den har ingen UI, men bruges af main.js til at opdatere UI'et.

//henter data fra JSON-filen og opretter den farm resten af applikationen bruger
import {Farm, Stald, So} from "./classes.js";

//henter JSON-filen og hånter den som et JS-objekt. Opretter stalde og soer ud fra dataene og opretter farm objektet.
const hentData = await fetch("./farm-data.json");
const data = await hentData.json();

//opretter stalde og soer ud fra dataene og opretter farm objektet.
const stalde = data.stalde.map(stald => new Stald(stald.navn, stald.antalStier, stald.stiKapacitet));
const soer = data.soer.map(so => new So(so.id, so.alder, so.stald, so.sti));

//Opretter en ny farm instance med de oprettede stalde og soer. Den eksporteres som farm, som resten af applikationen bruger.
export const farm = new Farm(stalde, soer);

