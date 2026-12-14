// Importerer klasserne så deres funktionalitet kan testes
import { So, Stald, Farm, Regler } from "./classes.js";

// To helper-funktioner 
// En til at oprette et flere søer hurtigt:
function lavTestSoer(antal, stald, sti, startId = 1) {
  const soer = [];
  for (let i = 0; i < antal; i++) {
    soer.push(new So(startId + i, "2025-01-01", stald, sti));
  }
  return soer;
}

//Og en til at oprette en ny farm. Der anvendes en ny til hver test, så vi undgår
//at ændringerne lavet i én test, påvirker de efterfølgende tests. 
function lavTestFarm(soer = []) {
  const stalde = [
    new Stald("gyltestald", 6, 2),
    new Stald("løbestald", 6, 2),
    new Stald("drægtighedsstald", 6, 2),
    new Stald("farestald", 6, 2)
  ];
  return new Farm(stalde, soer);
}

//Alle tests anvender AAA - arrange, act, assert - med mellemrum i mellem hver.
//-------- TEST AF REGLER-FUNKTIONERNE ---------//

//tests af stiFindes 
test("stiFindes: sti 3 findes i en stald med 6 stier", () => {
  const stald = new Stald("løbestald", 6, 4);

  const resultat = Regler.stiFindes(stald, 3);

  expect(resultat.ok).toBe(true);
});

test("stiFindes: sti 8 findes ikke i en stald med 6 stier", () => {
  const stald = new Stald("løbestald", 6, 4);

  const resultat = Regler.stiFindes(stald, 8);

  expect(resultat.ok).toBe(false);
});

test("stiFindes: grund nævner stald og sti", () => {
  const stald = new Stald("løbestald", 6, 4);

  const resultat = Regler.stiFindes(stald, 99);

  expect(resultat.ok).toBe(false);
  expect(resultat.grund).toContain("løbestald");
  expect(resultat.grund).toContain("sti 99");
});


//tests af erFuld
test("erFuld: sti med 7 af 8 pladser er ikke fuld", () => {
    const stald = new Stald("gyltestald", 6, 8);
    const soer = lavTestSoer(7, "gyltestald", 4);

    const resultat = Regler.erFuld(soer, stald, 4);

    expect(resultat.ok).toBe(true);
});

test("erFuld: sti med 8/8 pladser er fuld", () => {
    const stald = new Stald("gyltestald", 6, 8);
    const soer = lavTestSoer(8, "gyltestald", 4);

    const resultat = Regler.erFuld(soer, stald, 4);

    expect(resultat.ok).toBe(false);
});

test("erFuld: grund nævner stald, sti og kapacitet", () => {
    const stald = new Stald("farestald", 6, 8);
    const soer = lavTestSoer(8, "farestald", 1);

    const resultat = Regler.erFuld(soer, stald, 1);

    expect(resultat.ok).toBe(false);
    expect(resultat.grund).toContain("farestald");
    expect(resultat.grund).toContain("sti 1");
    expect(resultat.grund).toContain("8/8");
});


//Tests af maaFlytte 
test("maaFlytte: so fra gyltestald må flyttes til løbestald", () => {
    const so = new So(2801, "2025-05-10", "gyltestald", 4);

    const resultat = Regler.maaFlytte(so, "løbestald");

    expect(resultat.ok).toBe(true);
});

test("maaFlytte: so fra farestald må ikke flyttes til gyltestald", () => {
    const so = new So(3891, "2025-05-15", "farestald", 4);

    const resultat = Regler.maaFlytte(so, "gyltestald");

    expect(resultat.ok).toBe(false);
});

test("maaFlytte: so må flyttes til ny sti indenfor samme stald", () => {
    const so = new So(2801, "2025-05-10", "gyltestald", 4);

    const resultat = Regler.maaFlytte(so, "gyltestald");

    expect(resultat.ok).toBe(true);
});

//-------- TEST AF FARM-FUNKTIONERNE ---------//

//Test af flytning
test("flyt: lovlig flytning ændrer soens stald og sti", () => {
    const so = new So(1, "2025-05-10", "gyltestald", 1);
    const farm = lavTestFarm([so]);

    const resultat = farm.flyt(1, "løbestald", 3);

    expect(resultat.ok).toBe(true);
    expect(so.stald).toBe("løbestald");
    expect(so.sti).toBe(3);
});

test("flyt: ulovlig flytning afvises og soens placering er uændret", () => {
    const so = new So(1, "2025-05-10", "gyltestald", 1);
    const farm = lavTestFarm([so]);

    const resultat = farm.flyt(1, "farestald", 2);

    expect(resultat.ok).toBe(false);
    expect(so.stald).toBe("gyltestald");
    expect(so.sti).toBe(1);
});

test("flyt: flytning til fuld sti afvises, soens placering er uændret", () => {
    const so = new So(1, "2025-05-10", "gyltestald", 1);
    const fuldSo1 = new So(2, "2025-05-15", "løbestald", 3);
    const fuldSo2 = new So(3, "2025-05-20", "løbestald", 3);
    const farm = lavTestFarm([so, fuldSo1, fuldSo2]);

    const resultat = farm.flyt(1, "løbestald", 3);

    expect(resultat.ok).toBe(false);
    expect(so.stald).toBe("gyltestald");
    expect(so.sti).toBe(1);
});

//test af tilgang
test("tilgang: gyldig so tilføjes til farmen", () => {
    const farm = lavTestFarm();

    const resultat = farm.tilgang(1, "2025-05-10", "gyltestald", 1);

    expect(resultat.ok).toBe(true);
    expect(farm.soer.length).toBe(1);
    expect(farm.soer[0].stald).toBe("gyltestald");
    expect(farm.soer[0].sti).toBe(1);
});

test("tilgang: id findes allerede, så tilgangen afvises og beholdningen er uændret", () => {
    const so = new So(1, "2025-05-10", "gyltestald", 1);
    const farm = lavTestFarm([so]);

    const resultat = farm.tilgang(1, "2025-05-20", "gyltestald", 2);

    expect(resultat.ok).toBe(false);
    expect(farm.soer.length).toBe(1);
});

test("tilgang: alder angivet i tal afvises", () => {
    const farm = lavTestFarm();

    const resultat = farm.tilgang(1, 8, "gyltestald", 1);

    expect(resultat.ok).toBe(false);
    expect(farm.soer.length).toBe(0);
});

//test af afgang
test("afgang: so fjernes fra farmen", () => {
    const so1 = new So(1, "2025-05-10", "gyltestald", 1);
    const so2 = new So(2, "2025-05-15", "gyltestald", 1);
    const farm = lavTestFarm([so1, so2]);

    const resultat = farm.afgang(1);

    expect(resultat.ok).toBe(true);
    expect(farm.soer.length).toBe(1);
    expect(farm.soer[0].id).toBe(2);
});

test("afgang: sletning af ukendt so afvises", () => {
    const so = new So(1, "2025-05-10", "gyltestald", 1);
    const farm = lavTestFarm([so]);

    const resultat = farm.afgang(99);

    expect(resultat.ok).toBe(false);
    expect(farm.soer.length).toBe(1);
});

//Tilstand og soInfo funktionerne testes pt. ikke. 
//Der kunne testes på flere scenarier, samt edge cases.