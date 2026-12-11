
// Flytter en so til en ny stald og sti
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