// Nodeserveren. Sender sidens filer til browseren og tager imod ændringer
// (registrering, login, flyt, afgang og tilgang af søer), som gemmes i JSON-filer.
//
// Afhænger af:
//   classes.js      - Farm, Stald og So (reglerne for flyt og tilgang)
//   farm-data.json  - stalde og søer
//   brugere.json    - registrerede brugere (oprettes, hvis den ikke findes)
//
// Bruges af (routes, som browseren kalder med fetch):
//   script.js  - POST /registrer, POST /login
//   main.js    - PUT /soer/:id (flyt), DELETE /soer/:id (afgang), POST /tilgang
//
// Startes med: node server.js  ->  http://localhost:3000


// http giver os mulighed for at lave en server
import http from "http";
// fs giver os mulighed for at læse filer som vores javascript, html og css
import fs from "fs";
// Henter Farm-klassen med reglerne for flytning, tilgang og afgang
import { Farm, Stald, So } from "./classes.js";


// Filen, hvor farmen gemmes
const filnavn = "farm-data.json";

// Læser farmen fra JSON-filen og returnerer den som et objekt
function hentFarm() {
    const data = JSON.parse(fs.readFileSync(filnavn, "utf8"));
    const stalde = data.stalde.map(s => new Stald(s.navn, s.antalStier, s.stiKapacitet));
    const soer = data.soer.map(s => new So(s.id, s.alder, s.stald, s.sti));
    return new Farm(stalde, soer)
}

// Gemmer farmen i JSON-filen
function gemFarm(farm) {
    const data = { stalde: farm.stalde, soer: farm.soer };
    fs.writeFileSync(filnavn, JSON.stringify(data, null, 2));
}

// Opretter en server, som kan håndtere requests req = forespørgsler fra klienten, res = svar tilbage til klienten
const server = http.createServer(async function (req, res) {

    // ---------- BRUGERREGISTRERING ----------

    // Tjekker om både adressen og metode passer.
    if (req.url === "/registrer" && req.method === "POST") {

        // Vores tomme tekststreng der samler vores sendte data
        let body = "";

        // Samler voers data hver gang det ankommer fra browseren.
        req.on("data", function (chunk) {
            body += chunk;
        });

        // Når al data er modtaget, kører denne funktion
        req.on("end", function () {
            try {
                const data = JSON.parse(body); // Laver teksten om til et objekt
                const brugernavn = String(data.brugernavn || "").trim(); // Og værdien hentes ud

                if (brugernavn.length < 2 || brugernavn.length > 30) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ besked: "Navnet skal være mellem 2 og 30 tegn." }));
                    return;
                }

                // Læser eksisterende brugere, eller starter med en tom liste.
                let brugere = [];
                if (fs.existsSync("brugere.json")) {
                    brugere = JSON.parse(fs.readFileSync("brugere.json", "utf8"))
                }

                // Tjekker om navnet allerede er taget
                const findes = brugere.some(function (bruger) {
                    return bruger.brugernavn.toLowerCase() === brugernavn.toLowerCase();
                });

                if (findes) {
                    res.writeHead(409, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ besked: "Brugernavnet er allerede taget." }));
                    return;
                }

                //Tilføjer den nye bruger, gemmer hele listen i filen og svarer 201
                brugere.push({ brugernavn: brugernavn, oprettet: new Date().toISOString(), tema: "light" });
                fs.writeFileSync("brugere.json", JSON.stringify(brugere, null, 2));

                console.log("Ny bruger registreret:", brugernavn);

                res.writeHead(201, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ besked: "Du er registreret som " + brugernavn + "!" }));


            } catch (error) {
                // Kører fx hvis body ikke er gyldig JSON, så JSON.parse fejler
                console.error("Fejl ved registrering", error);
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ besked: "Ugyldig forspørgsel" }));
            };
        });

        return;
    }

    // ---------- LOG IND ----------
    // Body: { "brugernavn": "simon" }. Svarer 200 med brugernavnet eller 404,
    // hvis brugeren ikke findes.
    if (req.url === "/login" && req.method === "POST") {

        // Samler body på samme måde som ved registrering
        let body = ""

        req.on("data", function (chunk) {
            body += chunk;
        });

        req.on("end", function () {
            try {
                // Laver teksten fra browseren om til et objekt og henter navnet.
                // trim fjerner mellemrum i starten og slutningen af navnet.
                const data = JSON.parse(body);
                const brugernavn = String(data.brugernavn || "").trim();

                // Læser brugerne, eller en tom liste hvis filen ikke findes
                let brugere = [];
                if (fs.existsSync("brugere.json")) {
                    brugere = JSON.parse(fs.readFileSync("brugere.json", "utf-8"));
                }

                // Leder efter en bruger med det indtastede navn.
                // Findes der ingen, bliver bruger undefined, og så svarer vi 404 længere nede.
                const bruger = brugere.find(function (b) {
                    return b.brugernavn.toLowerCase() === brugernavn.toLowerCase();
                });

                if (!bruger) {
                    res.writeHead(404, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ besked: "Brugeren findes ikke. Registrer dig først." }))
                    return;
                }

                // Brugeren findes. Vi sender navnet med tilbage, så script.js kan gemme det
                // i localStorage og vise det i sidebaren.
                console.log("Bruger logget ind som:", bruger.brugernavn);

                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ besked: "Velkommen tilbage!", brugernavn: bruger.brugernavn }));

            } catch (error) {
                // Hvis det, browseren sendte, ikke er gyldig JSON, fejler JSON.parse,
                // og vi ender her i stedet for at serveren crasher.
                console.error("Fejl ved login", error);
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ besked: "Ugyldig forespørgsel" }));
            }
        });

        return;
    }

    // ---------- AFGANG ----------
    // Sletter en so. Id'et står i adressen, fx DELETE /soer/1015.
    // Svarer 200 hvis soen er slettet, 400 ved ugyldigt id og 404 hvis soen ikke findes.
    if (req.method === "DELETE" && req.url.startsWith("/soer/")) {

        // Henter id'et ud af adressen. "/soer/1015" deles ved "/" til ["", "soer", "1015"],
        // så id'et står på plads 2. Number laver teksten "1015" om til tallet 1015.
        const soId = Number(req.url.split("/")[2]);

        // Hvis id'et ikke er et helt tal (fx /soer/abc), stopper vi her og svarer 400
        if (!Number.isInteger(soId)) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ besked: "Ugyldigt id" }));
            return;
        }

        try {
            // Læser hele farmen fra filen og leder efter soens plads i listen.
            // Findes soen ikke, bliver index -1, og så svarer vi 404
            const data = JSON.parse(fs.readFileSync("farm-data.json", "utf8"));

            const index = data.soer.findIndex(function (so) {
                return so.id === soId;
            });

            if (index === -1) {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ besked: "So " + soId + " findes ikke" }));
                return;
            }

            // Fjerner soen fra listen og skriver hele farmen tilbage i filen.
            // Filen bliver overskrevet, så soen er væk, næste gang den læses.
            data.soer.splice(index, 1);
            fs.writeFileSync("farm-data.json", JSON.stringify(data, null, 2));

            console.log("So afgået:", soId);

            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ besked: "So " + soId + " er afgået" }))

        } catch (error) {
            // Hvis farm-data.json ikke kan læses (fx hvis den er ødelagt), svarer vi 500,
            // som betyder, at fejlen ligger på serveren
            console.error("Fejl ved afgang", error);
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ besked: "Serverfejl" }));
        }
        return;
    }

    // ---------- FLYT ----------
    // Flytter en so til en ny stald og/eller sti. Id'et står i adressen, fx PUT /soer/1015,
    // og den nye placering i body: { "stald": "løbestald", "sti": 2 }.
    // Svarer 200 hvis soen er flyttet, eller 400 hvis flytningen ikke er tilladt.
    if (req.method === "PUT" && req.url.startsWith("/soer/")) {

        // Henter id'et ud af adressen og samler body, som ved de andre routes
        const soId = Number(req.url.split("/")[2]);
        let body = "";

        req.on("data", function (chunk) {
            body += chunk;
        });

        req.on("end", function () {
            try {
                const input = JSON.parse(body);

                // Henter farmen og lader Farm-klassen flytte soen. Den tjekker selv reglerne
                // (findes soen, er flytningen tilladt, findes stien, er der plads).
                // Stiens nummer kommer som tekst fra dropdownen, så det laves om til et tal.
                const data = hentFarm();
                const farm = new Farm(data.stalde, data.soer);

                const resultat = farm.flyt(soId, input.stald, Number(input.sti));

                // Hvis en af reglerne ikke er overholdt, sender vi grunden tilbage
                // og gemmer ingenting
                if (!resultat.ok) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ besked: resultat.grund }));
                    return;
                }

                // Flytningen er godkendt, så den nye placering gemmes i filen
                gemFarm(data)
                console.log(resultat.besked)

                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ besked: resultat.besked }))

            } catch (error) {
                console.error("Fejl ved flytning", error)
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ besked: "Ugyldig forespørgsel" }))

            }
        });
        return;
    }

    // Tilføjer en ny so. Body: { "id": 1050, "alder": "2025-06-28", "stald": "gyltestald", "sti": 1 }.
    // Svarer 201 hvis soen er tilføjet, eller 400 hvis reglerne ikke er overholdt.
    if (req.url === "/tilgang" && req.method === "POST") {

        // Samler body på samme måde som ved de andre routes
        let body = "";

        req.on("data", function (chunk) {
            body += chunk;
        });

        req.on("end", function () {
            try {
                const nySo = JSON.parse(body);

                // Henter farmen og lader Farm-klassen tilføje soen. Den tjekker selv,
                // at id og fødselsdato er gyldige, at stalden må modtage nye søer,
                // og at der er plads i stien.
                const farm = hentFarm();
                const resultat = farm.tilgang(nySo.id, nySo.alder, nySo.stald, nySo.sti);

                if (!resultat.ok) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify(resultat));
                    return;
                }

                // Soen er tilføjet, så farmen gemmes i filen
                gemFarm(farm);
                console.log("Ny so er tilføjet:", nySo.id)

                res.writeHead(201, { "Content-Type": "application/json" });
                res.end(JSON.stringify(resultat))
            } catch (error) {
                console.error("fejl ved tilgang", error);
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, grund: "Serverfejl ved tilføjelse af so" }));
            }
        });
        return;
    }

    // ---------- FILER TIL BROWSEREN ----------
    // Når siden åbnes, beder browseren om hver fil for sig: HTML, CSS, JavaScript og billeder.
    // Hver fil sendes med sin egen Content-Type, så browseren ved, hvad den får.

    // Sender forsiden, når browseren går ind på localhost:3000
    if (req.url === "/") {
        fs.readFile("index.html", function (error, data) {

            if (error) {
                res.writeHead(404);
                res.end("Filen blev ikke fundet.");
                return;
            }

            res.writeHead(200, { "Content-Type": "text/html" });
            res.end(data);

        });
    }

    // Sender JavaScript-filerne. Kun filerne på listen kan hentes, så ingen udefra
    // kan hente fx server.js eller brugere.json.
    // "." + req.url gør "/main.js" til "./main.js", altså filen i projektmappen.
    else if (["/script.js", "/sti.js", "/classes.js", "/test.js", "/sideBar.js", "/farm.js", "/main.js", "/tilgangModal.js", "/soInfoModal.js"].includes(req.url)) {

        fs.readFile("." + req.url, function (error, data) {

            if (error) {
                res.writeHead(404);
                res.end("Filen blev ikke fundet.");
                return;
            }

            res.writeHead(200, { "Content-Type": "text/javascript" });
            res.end(data);

        });
    }

    // Sender farmens data, som farm.js henter, når siden starter
    else if (req.url === "/farm-data.json") {
        fs.readFile("farm-data.json", function (error, data) {
            if (error) {
                res.writeHead(404);
                res.end("Filen blev ikke fundet.");
                return;
            }
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(data);
        });
    }

    // Sender CSS'en
    else if (req.url === "/style.css") {

        fs.readFile("style.css", function (error, data) {

            if (error) {
                res.writeHead(404);
                res.end("Filen blev ikke fundet.");
                return;
            }

            res.writeHead(200, { "Content-Type": "text/css" });
            res.end(data);

        });
    }

     // Sender billeder fra images-mappen, fx /images/lade.png
    else if (req.url.startsWith("/images/")) {

        fs.readFile("." + req.url, function (error, data) {

            if (error) {
                res.writeHead(404);
                res.end("Filen blev ikke fundet.");
                return;
            }

            res.writeHead(200, { "Content-Type": "image/png" });
            res.end(data);

        });
    }

    // Hvis ingen af blokkene ovenfor passede, findes adressen ikke, og vi svarer 404
    else {
        res.writeHead(404);
        res.end("Siden blev ikke fundet.")
    }
});
// Start serveren
server.listen(3000, function () {
    console.log("Serveren kører på http://localhost:3000");
});