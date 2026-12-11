// Klient kode til flytning af stald og sti.
async function registrerFlyt(soId, stald, sti) {
    try {
        const svar = await fetch("/soer/" + soId, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({stald: stald, sti: sti})
});
const data = await svar.json();

if (!svar.ok) {
    visBesked(data.besked) // true
    return;
}

farm.flyt(soId, stald, sti)
visBesked("✓ " + data.besked);
opdaterUI();

} catch (error) {
    visBesked("Kunne ikke kontakte serveren") //true
}
}

// 3 KODE SOM SKAL TILFØJES
aktiverFlytKnapper(document.querySelector("#sti-container"), () => farm.tilstand());
aktiverAfgangKnapper(document.querySelector("#sti-container"), registrerAfgang)
aktiverBekræftKnapper(document.querySelector("#sti-container"), registrerFlyt);
opdaterUI();