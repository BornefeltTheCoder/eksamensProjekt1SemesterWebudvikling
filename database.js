import fs from "fs";

const filnavn = "farm-data.json";

// Læser farmen fra JSON-filen og returnerer den som et objekt
export function hentFarm() {
    const tekst = fs.readFileSync(filnavn, "utf8");
    return JSON.parse(tekst);
}

// Gemmer farmen i JSON-filen
export function gemFarm(farm) {
    const tekst = JSON.stringify(farm, null, 2);
    fs.writeFileSync(filnavn, tekst);
}