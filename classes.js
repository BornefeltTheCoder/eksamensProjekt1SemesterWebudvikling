// Klasserne og reglerne for farmen: So, Stald, Regler og Farm.
// Alle ændringer af farmen (flyt, tilgang og afgang) går gennem Farm, som tjekker reglerne først.
// Filen bruges både i browseren og på serveren, så reglerne kun står ét sted.
//
// Afhænger af:
//   ingen andre filer
//
// Bruges af:
//   farm.js          - Farm, Stald, So (farmen i browseren)
//   server.js        - Farm, Stald, So (farmen på serveren)
//   sti.js           - Regler.tilladteFlytninger
//   tilgangModal.js  - Regler.tilladteTilgange

// So med placering (stald + sti. disse udregnes fra søerne).
export class So {
  constructor(id, alder, stald, sti) {
    this.id = id;       // øremærke, unikt
    this.alder = alder; // fødselsdato i tekst: "ÅÅÅÅ-MM-DD"
    this.stald = stald; // staldens navn, fx "løbestald"
    this.sti = sti;     // stiens nummer, startende fra 1
  }

   // Alder i hele måneder, regnet ud fra fødselsdatoen
  alderIMaaneder() {
    const fodt = new Date(this.alder);
    const nu = new Date();
    let maaneder = (nu.getFullYear() - fodt.getFullYear()) * 12;
    maaneder += nu.getMonth() - fodt.getMonth();
    if (nu.getDate() < fodt.getDate()) {
      maaneder -= 1;   // måneden er ikke fuldt gået endnu
    }
    return maaneder;
  }
}

// Stald. Stalden kender ikke selv sine søer.
export class Stald {
  constructor(navn, antalStier, stiKapacitet) {
    this.navn = navn;
    this.antalStier = antalStier;
    this.stiKapacitet = stiKapacitet; // max antal søer pr. sti
  }
}

// Reglerne for farmen. Alle regler returnerer objekter:
//   { ok: true }  eller  { ok: false, grund: "tekst til statusstriben" }
export class Regler {
  // Hvilke stalde en so må flytte til, fra hver stald.
  static tilladteFlytninger = {
    "gyltestald": ["løbestald"],
    "løbestald": ["drægtighedsstald"],
    "drægtighedsstald": ["farestald"],
    "farestald": ["løbestald"]
  };

  // Nye søer udefra må kun komme ind i disse stalde. (unless? :D)
  static tilladteTilgange = ["gyltestald"];

  // Tjekker om soen må flytte til den valgte stald. Kigger kun på staldene, ikke på pladsen.
  static maaFlytte(so, tilStaldNavn) {
    // Skift af sti i samme stald er altid tilladt
    if (so.stald === tilStaldNavn) {
      return { ok: true };
    }
    const tilladte = Regler.tilladteFlytninger[so.stald];
    if (!tilladte || !tilladte.includes(tilStaldNavn)) {
      return { ok: false, grund: `Flytning fra ${so.stald} → ${tilStaldNavn} er ikke tilladt` };
    }
    return { ok: true };
  }

  // Tjekker at stien faktisk findes i stalden (fx afvises sti 7 i en stald med 6 stier)
  static stiFindes(stald, stiNr) {
    if (!Number.isInteger(stiNr) || stiNr < 1 || stiNr > stald.antalStier) {
      return { ok: false, grund: `${stald.navn} har ikke sti ${stiNr}` };
    }
    return { ok: true };
  }

  // Tjekker om stien er fuld, ved at tæller søerne i stien og sammenligne med kapaciteten.
  static erFuld(soer, stald, stiNr) {
    const antal = soer.filter(s => s.stald === stald.navn && s.sti === stiNr).length;
    if (antal >= stald.stiKapacitet) {
      return { ok: false, grund: `${stald.navn}, sti ${stiNr} er fyldt op (${antal}/${stald.stiKapacitet})` };
    }
    return { ok: true };
  }
}

// Farmen. Alle ændringer går gennem denne klasse på denne måde:
// 1. tjekker alt  2. afviser med grund hvis noget fejler  3. ændrer først til sidst
export class Farm {
  constructor(stalde, soer) {
    this.stalde = stalde;   // liste af Stald
    this.soer = soer;       // liste af So
  }

  // Flyt en so til en ny stald og/eller sti.
  flyt(soId, tilStaldNavn, tilSti) {
    // Tjekker om soen findes
    const so = this.soer.find(s => s.id === soId);
    if (!so) {
      return { ok: false, grund: `So ${soId} findes ikke` };
    }

    // Tjekker om tilStalden findes
    const tilStald = this.stalde.find(s => s.navn === tilStaldNavn);
    if (!tilStald) {
      return { ok: false, grund: `Stalden ${tilStaldNavn} findes ikke` };
    }

    // Afvis hvis soen allerede er der 
    if (so.stald === tilStaldNavn && so.sti === tilSti) {
      return { ok: false, grund: `So ${soId} står allerede der` };
    }

    // Reglerne i rækkefølge - vi tjekker ikke kapacitet på en ikke-eksisterende sti.
    const flytTjek = Regler.maaFlytte(so, tilStaldNavn);
    if (!flytTjek.ok) {
      return flytTjek;
    }

    const stiTjek = Regler.stiFindes(tilStald, tilSti);
    if (!stiTjek.ok) {
      return stiTjek;
    }

    const pladsTjek = Regler.erFuld(this.soer, tilStald, tilSti);
    if (!pladsTjek.ok) {
      return pladsTjek;
    }

    // Alle tjek er bestået. Nu ændres soens placering.
    const fra = `${so.stald} · sti ${so.sti}`;
    so.stald = tilStaldNavn;
    so.sti = tilSti;
    return { ok: true, besked: `So ${soId} flyttet fra ${fra} til ${tilStaldNavn} · sti ${tilSti}` };
  }


  // Registrer en ny so udefra.
  tilgang(id, alder, tilStaldNavn, tilSti) {
    // Tjek selve inputtet:
    //Tjekker id: 
    if (!Number.isInteger(id) || id < 1) {
      return { ok: false, grund: "Id skal være et positivt heltal" };
    }
    if (this.soer.some(s => s.id === id)) {
      return { ok: false, grund: `So ${id} findes allerede` };
    }
    //Tjekker alder
    if (typeof alder !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(alder)) {
    return { ok: false, grund: "Fødselsdatoen skal skrives som ÅÅÅÅ-MM-DD" };
    }
    const dato = new Date(alder);
    if (isNaN(dato.getTime())) {
      return { ok: false, grund: "Fødselsdatoen er ikke en gyldig dato" };
    }
    if (dato > new Date()) {
      return { ok: false, grund: "Fødselsdatoen kan ikke være i fremtiden" };
    }
    //Tjekker om tilStalden er gyldig
    if (!Regler.tilladteTilgange.includes(tilStaldNavn)) {
      return { ok: false, grund: `Nye søer må ikke komme ind i ${tilStaldNavn}` };
    }

    // Tjekker at tilStalden findes 
    const tilStald = this.stalde.find(s => s.navn === tilStaldNavn);
    if (!tilStald) {
      return { ok: false, grund: `Stalden ${tilStaldNavn} findes ikke` };
    }

    // Tjekekr at stien findes
    const stiTjek = Regler.stiFindes(tilStald, tilSti);
    if (!stiTjek.ok) {
      return stiTjek;
    }

    //Tjekker at det er plads på stien
    const pladsTjek = Regler.erFuld(this.soer, tilStald, tilSti);
    if (!pladsTjek.ok) {
      return pladsTjek;
    }

    // Alle tjek er bestået. Nu tilføjes soen.
    this.soer.push(new So(id, alder, tilStaldNavn, tilSti));
    return { ok: true, besked: `So ${id} er tilført ${tilStaldNavn} · sti ${tilSti}` };
  }

  // Afgang registreres/So slettes
  afgang(soId) {
    if (!Number.isInteger(soId)) {
      return { ok: false, grund: "Id skal være et heltal" };
    }

    // findIndex giver soens plads i listen, eller -1 hvis den ikke findes
    const index = this.soer.findIndex(s => s.id === soId);
    if (index === -1) {
      return { ok: false, grund: `So ${soId} findes ikke` };
    }

    this.soer.splice(index, 1); // fjern præcis én so på denne plads
    return { ok: true, besked: `So ${soId} er afgået` };
  }

  // Overblik over hele farmen: stalde, stier og antal søer i hver
  tilstand() {
    const stalde = [];
    let totalSoer = 0;
    let totalStier = 0;
    let totalKapacitet = 0;

    for (const stald of this.stalde) {
      const stier = [];
      let antalISoerStald = 0;

      // Gå alle stier i stalden igennem og find søerne i hver
      for (let nr = 1; nr <= stald.antalStier; nr++) {
        const soerISti = this.soer.filter(s => s.stald === stald.navn && s.sti === nr);

        // Send kun de oplysninger, klienten skal bruge, ikke selve So-objekterne
        const soerListe = [];
        for (const so of soerISti) {
          soerListe.push({ id: so.id, alder: so.alderIMaaneder() });
        }

        stier.push({
          nr: nr,
          antal: soerISti.length,
          kapacitet: stald.stiKapacitet,
          soer: soerListe
        });
        antalISoerStald += soerISti.length;
      }

      const kapacitet = stald.antalStier * stald.stiKapacitet;
      stalde.push({
        navn: stald.navn,
        antalStier: stald.antalStier,
        kapacitet: kapacitet,
        antalSoer: antalISoerStald,
        stier: stier
      });

      // Læg til farmens totaler ("Farmen i alt")
      totalSoer += antalISoerStald;
      totalStier += stald.antalStier;
      totalKapacitet += kapacitet;
    }

    return {
      stalde: stalde,
      total: {
        antalSoer: totalSoer,
        antalStier: totalStier,
        ledigePladser: totalKapacitet - totalSoer
      }
    };
  }

  // Information om én enkelt so.
  soInfo(soId) {
    const so = this.soer.find(s => s.id === soId);
    if (!so) {
      return { ok: false, grund: `So ${soId} findes ikke` };
    }
    return { ok: true, so: { id: so.id, alder: so.alderIMaaneder(), stald: so.stald, sti: so.sti } };
  } 
}