import { stiKort, aktiverFlytKnapper } from "./sti.js"

const løbestald = {navn: "løbestald", antalStier: 6, stiKapacitet: 4};

const soer = [
  { id: 1702, navn: "Gerda", alder: 3, stald: "løbestald", sti: 4, status: "aktiv" },
  { id: 2007, navn: "", alder: 2, stald: "løbestald", sti: 4, status: "aktiv" }
  
]

const main = document.querySelector("#test")
document.querySelector("#test").innerHTML = stiKort(løbestald, 4, soer) + stiKort(løbestald, 5, soer);
aktiverFlytKnapper(main);