import { farm } from "./farm.js";

//variable som styrer hvilken stald brugeren har valgt (null = ingen valgt)
let aktivStald = null;

//function som gemmer den valgte Stald og tegner sidebaren igen så hover/markering opdateres
function valgtStald(staldNavn) {
    aktivStald = staldNavn;
    visStalde();
}

//bygger listen af stalde i sidebaren ud fra farmens aktuelle tilstand (skal hente JSON data senere)
function visStalde(){

    const sidebarListe = document.querySelector("#sidebar-nav ul");
    const tilstand = farm.tilstand();

    //tømmer listen først for at undgå duplikater når vi tegner den igen.
    sidebarListe.innerHTML = "";

    
    for(const stald of tilstand.stalde){

        //opretter li med et link per stald.
        const listedElemenet = document.createElement("li");
        const staldLink  = document.createElement("a");
        
        staldLink.href = "#"
        staldLink.className = "stald"

        //tjekker og markere den aktive stald.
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
        //click event som fanger når brugeren klikker på en stald og kalder valgtStald funktionen.
        staldLink.addEventListener("click", function(event){
            event.preventDefault();
            valgtStald(stald.navn);
        });

        listedElemenet.appendChild(staldLink);
        sidebarListe.appendChild(listedElemenet);
    }
}

visStalde();