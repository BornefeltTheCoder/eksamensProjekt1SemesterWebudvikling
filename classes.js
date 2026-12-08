export class So { 
  constructor(id, alder, stald = null, sti = null) { 
    this.id = id; 
    this.alder = alder; 
    this.stald = stald; 
    this.sti = sti; 
    //this.status = "aktiv";   // eller "afgaaet" 
  } 
} 

export class Stald { 
  constructor(navn, antalStier, stiKapacitet) { 
    this.navn = navn; 
    this.antalStier = antalStier; 
    this.stiKapacitet = stiKapacitet; 
  } 
} 

export class Regler { 
  static tilladteFlytninger = { 
    "gyltestald": ["løbsstald"], 
    "løbsstald": ["drægtighedsstald"], 
    "drægtighedsstald": ["farestald"], 
    "farestald": ["løbsstald"] 
  }; 
 
  static maaFlytte(so, tilStald) { 
    return Regler.tilladteFlytninger[so.stald]?.includes(tilStald) ?? false; 
  } 
 
  static erFuld(soer, stald, stiNr) { 
    const antal = soer.filter(s => s.status === "aktiv" && s.stald === stald.navn && s.sti === stiNr).length; 
    return antal >= stald.stiKapacitet; 
  } 
} 

export class Farm { 
  constructor(stalde, soer) { 
    this.stalde = stalde;   // liste af Stald 
    this.soer = soer;       // liste af So 
  } 
  flyt(soId, tilStald, tilSti) { /* find so, tjek Regler, ændr stald og sti */ } 
  tilgang(navn, alder)         { /* lav ny so, server giver id */ } 
  afgang(soId, aarsag)         { /* sæt status til "afgaaet" */ } 
  tilstand()                   { /* stalde, stier og antal søer i hver */ } 
} 