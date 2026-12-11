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
    fs.writeFileSync(filnavn, JSON.stringify(data, null,2));
}
 
//opretter en server, som kan håndtere requests req = forespørgsler fra klienten, res = svar tilbage til klienten
const server = http.createServer(async function (req, res) {
 
    // BRUGER REGISTRERING
 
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
 
                brugere.push({ brugernavn: brugernavn, oprettet: new Date().toISOString(), tema: "light" });
                fs.writeFileSync("brugere.json", JSON.stringify(brugere, null, 2));
 
                console.log("Ny bruger registreret:", brugernavn);
 
                res.writeHead(201, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ besked: "Du er registreret som " + brugernavn + "!" }));
 
 
            } catch (error) {
                console.error("Fejl ved registrering", error);
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ besked: "Ugyldig forspørgsel" }));
            };
        });
 
        return;
    }
 
    // LOG IND
    // Tjekker om brugeren findes i brugere.json
    if (req.url === "/login" && req.method === "POST") {
 
        let body = ""
 
        req.on("data", function (chunk) {
        body += chunk;
    });
 
    req.on("end", function () {
        try {
            const data = JSON.parse(body);
            const brugernavn = String(data.brugernavn || "").trim();
 
            // Rettede fejl:
            let brugere = [];
            if (fs.existsSync("brugere.json")) {
                brugere = JSON.parse(fs.readFileSync("brugere.json", "utf-8"));
            }
         
            const bruger = brugere.find(function (b) {
                return b.brugernavn.toLowerCase() === brugernavn.toLowerCase();
            });
 
            if (!bruger) {
                res.writeHead(404, { "Content-Type": "application/json"});
                res.end(JSON.stringify({ besked: "Brugeren findes ikke. Registrer dig først."}))
                return;
            }
 
            console.log("Bruger logget ind som:", bruger.brugernavn);
 
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ besked: "Velkommen tilbage!", brugernavn: bruger.brugernavn}));
 
        } catch (error) {
            console.error("Fejl ved login", error);
            res.writeHead(400, {"Content-Type": "application/json"});
            res.end(JSON.stringify({ besked: "Ugyldig forespørgsel"}));
        }
    });
 
    return;
}
//Afgang af so
if (req.method === "DELETE" && req.url.startsWith("/soer/")) {
    const soId = Number(req.url.split("/")[2]);
 
    if(!Number.isInteger(soId)) {
        res.writeHead(400, {"Content-Type": "application/json"});
        res.end(JSON.stringify({besked: "Ugyldigt id"}));
        return;
    }
 
    try {
        const data = JSON.parse(fs.readFileSync("farm-data.json", "utf8"));
 
        const index = data.soer.findIndex(function (so) {
            return so.id === soId;
        });
       
        if (index === -1) {
            res.writeHead(404, {"Content-Type": "application/json"});
            res.end(JSON.stringify({besked: "So " + soId + " findes ikke"}));
            return;
        }
        data.soer.splice(index, 1);
        fs.writeFileSync("farm-data.json", JSON.stringify(data, null, 2));
 
        console.log("So afgået:", soId);
 
        res.writeHead(200, {"Content-Type": "application/json"});
        res.end(JSON.stringify({besked: "So " + soId + " er afgået"}))
       
    } catch (error) {
        console.error("Fejl ved afgang", error);
        res.writeHead(500, {"Content-Type": "application/json"});
        res.end(JSON.stringify({besked: "Serverfejl"}));
    }
    return;
}

if (req.method === "PUT" && req.url.startsWith("/soer/")) {
    
    const soId = Number(req.url.split("/")[2]);
    let body ="";

    req.on("data", function (chunk) {
        body +=chunk;
    });
    req.on("end", function () {
        try {
            const input = JSON.parse(body);

            const data = hentFarm();
            const farm = new Farm(data.stalde, data.soer);

            const resultat = farm.flyt(soId, input.stald, Number(input.sti));

            if (!resultat.ok) {
                res.writeHead(400, {"Content-Type": "application/json"});
                res.end(JSON.stringify({besked: resultat.grund}));
                return;
            }
            gemFarm(data)
            console.log(resultat.besked)

            res.writeHead(200, {"Content-Type": "application/json"});
            res.end(JSON.stringify({besked: resultat.besked}))

        } catch (error) {
            console.error("Fejl ved flytning", error)
            res.writeHead(400, {"Content-Type": "application/json"});
            res.end(JSON.stringify({besked: "Ugyldig forespørgsel"}))

        }
    });
    return;
}
 
if (req.url ==="/tilgang" && req.method === "POST") {
    let body = "";
 
    req.on("data", function(chunk){
        body += chunk;
    });
 
    req.on("end", function() {
        try{
            const nySo = JSON.parse(body);
 
            const farm = hentFarm();
            const resultat = farm.tilgang(nySo.id, nySo.alder, nySo.stald, nySo.sti);
 
            if(!resultat.ok){
                res.writeHead(400, { "Content-Type": "application/json"});
                res.end(JSON.stringify(resultat));
                return;
            }
 
            gemFarm(farm);
            console.log("Ny so er tilføjet:", nySo.id)
 
            res.writeHead(201, { "Content-Type": "application/json"});
            res.end(JSON.stringify(resultat))
        } catch (error) {
            console.error("fejl ved tilgang", error);
            res.writeHead(500, { "Content-Type": "application/json"});
            res.end(JSON.stringify({ ok: false, grund: "Serverfejl ved tilføjelse af so" }));
        }
    });
    return;
}
 
 
 // Hent HTML -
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
 
    //Ændret fra: else if (req.url === "/script.js") { til
else if (["/script.js", "/sti.js", "/classes.js", "/test.js", "/sideBar.js", "/farm.js", "/main2.js", "/tilgangModal.js", "/soInfoModal.js"].includes(req.url)) {
 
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
 
    // Hent CSS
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
 
     // Hent billeder fra images-mappen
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
 
    else {
        res.writeHead(404);
        res.end("Siden blev ikke fundet.")
    }
});
// Start serveren
server.listen(3000, function () {
    console.log("Serveren kører på http://localhost:3000");
});