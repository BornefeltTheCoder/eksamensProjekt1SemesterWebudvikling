//sidebar.js står for at tegne sidebaren og vise en liste over stalde samt- farmens nøgletal. 
//Sidebaren gemmer ikke noget data. Den viser kun hvad der er i farmen. Sidebaren kaldes i main.js

//funktion som tegner sidebaren med stalde og farmens nøgletal. vedKlik er main.js' funktion som kaldes ved klik på en stald i sidebaren.
export function visSidebar(tilstand, aktivStald, vedKlik) {
    visStalde(tilstand.stalde, aktivStald, vedKlik);
    visTotal(tilstand.total);
}

//funktion som bygger listen af stalde udfra de data main.js sender.
function visStalde(stalde, aktivStald, vedKlik) {
    const sidebarListe = document.querySelector("#sidebar-nav ul");

    //tømmer listen for indhold, så de ikke bliver tilføjet flere gange
    sidebarListe.innerHTML = "";

    //opretter et li Element med et link for hver stald i farmen.
    for(const stald of stalde){
        const listedElemenet = document.createElement("li");
        const staldLink  = document.createElement("a");
        
        staldLink.href = "#"
        staldLink.className = "stald"

        //tjekker om staldens navn er den aktive stald, og tilføjer aria-current og active class hvis det er tilfældet.
        if(stald.navn === aktivStald){
            staldLink.setAttribute("aria-current", "true");
            staldLink.classList.add("active");
        }

        //indholdet i linket - icon, staldnavn og nøgletal.
        staldLink.innerHTML = `
            <img src="images/lade.png" alt="ladeLogo">
            <div>
                <h2>${stald.navn}</h2>
                <p>${stald.antalSoer}/${stald.kapacitet} søer · ${stald.antalStier} stier</p>
            </div>
        `;

        //Ved klik: stopper browserens default (scroll til toppen) og kalder main.js' funktion vedKlik med staldens navn som argument.
        staldLink.addEventListener("click", function(event){
            event.preventDefault();
            vedKlik(stald.navn);
        });

        listedElemenet.appendChild(staldLink);
        sidebarListe.appendChild(listedElemenet);
    }
}

//funktion som udfylder "farmen i alt" nederes i sidebaren med totalerne fra tilstand() i farm.js. 
//Den kaldes fra visSidebar() som main.js kalder når der skal opdateres UI.
  function visTotal(total) {
        document.querySelector("#farm-tal").innerHTML = `
            <h2>Farm i alt</h2>
            <p> Antal søer <strong> ${total.antalSoer}</strong> </p>
            <p> Antal stier <strong>${total.antalStier}</strong></p>
            <p> Kapacitet <strong>${total.ledigePladser}</strong></p>
        `;
    } 