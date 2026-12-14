// import { stiKort, aktiverFlytKnapper } from "./sti.js"


// // ---------------------------------------------------------------------
// // TESTDATA: stalden
// //   navn         - bruges til at finde søerne i stalden og til stiens navn ("L4")
// //   antalStier   - hvor mange stier stalden har. BRUGES IKKE endnu.
// //                  Kan bruges i en løkke til at tegne alle stierne (L1-L6).
// //   stiKapacitet - hvor mange søer der er plads til i hver sti (bruges til "2/4"
// //                  og til at afgøre, om stien er fuld)
// // ---------------------------------------------------------------------
// const løbestald = {navn: "løbestald", antalStier: 6, stiKapacitet: 4};


// // ---------------------------------------------------------------------
// // TESTDATA: søerne
// //   id     - soens nummer. Skal være UNIKT (se NB nedenfor).
// //   navn   - kan være tomt ("")
// //   alder  - i år
// //   stald  - skal staves PRÆCIS som staldens navn, ellers bliver soen ikke vist
// //   sti    - hvilket sti-nummer soen står i
// //   status - kun søer med "aktiv" bliver vist
// //
// // NB: De to sidste søer har begge id 2007. Det er ikke et problem lige nu,
// // men når Flyt og Afgang skal finde soen i listen ud fra id'et, vil de
// // altid finde den første. Giv den sidste fx id 2008.
// // ---------------------------------------------------------------------
// const soer = [
//   { id: 1702, navn: "Gerda", alder: 3, stald: "løbestald", sti: 4, status: "aktiv" },
//   { id: 2007, navn: "", alder: 2, stald: "løbestald", sti: 4, status: "aktiv" },
//     { id: 2007, navn: "", alder: 2, stald: "løbestald", sti: 5, status: "aktiv" }

// ]

// const main = document.querySelector("#test")
// document.querySelector("#test").innerHTML = stiKort(løbestald, 4, soer) + stiKort(løbestald, 5, soer);
// aktiverFlytKnapper(main);