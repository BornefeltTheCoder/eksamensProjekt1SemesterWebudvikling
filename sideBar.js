// sideBar.js
// Tegner sidebaren med listen over stalde og farmens nøgletal ("Farm i alt").
// Sidebaren gemmer ingen data selv. Den viser kun det, der står i farmens tilstand.
//
// Afhænger af:
//   index.html  - #sidebar-nav ul og #farm-tal
//   images/     - lade.png (ikonet ved hver stald)
//
// Bruges af:
//   main.js     - visSidebar

// Tegner hele sidebaren: listen over stalde og farmens nøgletal.
// vedKlik er main.js' funktion vælgStald, som kaldes, når der klikkes på en stald.
export function visSidebar(tilstand, aktivStald, vedKlik) {
    visStalde(tilstand.stalde, aktivStald, vedKlik);
    visTotal(tilstand.total);
}

// Funktion som bygger listen af stalde udfra de data main.js sender.
function visStalde(stalde, aktivStald, vedKlik) {
    const sidebarListe = document.querySelector("#sidebar-nav ul");

    // Tømmer listen for indhold, så de ikke bliver tilføjet flere gange
    sidebarListe.innerHTML = "";

    // Opretter et li Element med et link for hver stald i farmen.
    for(const stald of stalde){
        const listedElemenet = document.createElement("li");
        const staldLink  = document.createElement("a");
        
        staldLink.href = "#"
        staldLink.className = "stald"

        // Tjekker om staldens navn er den aktive stald, og tilføjer aria-current og active class hvis det er tilfældet.
        if(stald.navn === aktivStald){
            staldLink.setAttribute("aria-current", "true");
            staldLink.classList.add("active");
        }

        // Indholdet i linket - icon, staldnavn og nøgletal.
        staldLink.innerHTML = `
            <img src="images/lade.png" alt="ladeLogo">
            <div>
                <h2>${stald.navn}</h2>
                <p>${stald.antalSoer}/${stald.kapacitet} søer · ${stald.antalStier} stier</p>
            </div>
        `;

        // Ved klik: stopper browserens default (scroll til toppen) og kalder main.js' funktion vedKlik med staldens navn som argument.
        staldLink.addEventListener("click", function(event){
            event.preventDefault();
            vedKlik(stald.navn);
        });

        listedElemenet.appendChild(staldLink);
        sidebarListe.appendChild(listedElemenet);
    }
}

// Funktion som udfylder "farmen i alt" nederes i sidebaren med totalerne fra tilstand() i farm.js. 
// Den kaldes fra visSidebar() som main.js kalder når der skal opdateres UI.
  function visTotal(total) {
        document.querySelector("#farm-tal").innerHTML = `
            <h2>Farm i alt</h2>
            <p> Antal søer <strong> ${total.antalSoer}</strong> </p>
            <p> Antal stier <strong>${total.antalStier}</strong></p>
            <p> Kapacitet <strong>${total.ledigePladser}</strong></p>
        `;
    } 