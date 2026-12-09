// // ---------- BRUGERREGISTRERING (dialog) ----------
// // NYT: Erstatter den gamle registrerings-formular. Dialogen (#lock-screen) står i index.html.

// const lockScreen = document.getElementById("lock-screen");
// const unlockBtn = document.getElementById("unlock-btn");
// const inputField = document.getElementById("input-field");
// const warningText = document.getElementById("warning-text");

// // NYT: Dialogen vises kun, hvis brugeren IKKE allerede har et navn gemt i localStorage.
// // showModal() låser baggrunden (show() gør ikke).
// if (!localStorage.getItem("brugernavn")) {
//     lockScreen.showModal();
// }

// // NYT: Forhindrer, at dialogen lukkes med Escape-tasten.
// lockScreen.addEventListener("cancel", (e) => e.preventDefault());

// // NYT: Når brugeren trykker på "Bekræft", tjekkes navnet og sendes til serveren.
// unlockBtn.addEventListener("click", () => {
//     const brugernavn = inputField.value.trim();

//     if (brugernavn === "") {
//         warningText.textContent = "Du skal skrive et brugernavn";
//         return;
//     }

//     registrerBruger(brugernavn);
// });

// // NYT: Sender navnet til serveren og lukker først dialogen, når serveren har godkendt det.
// async function registrerBruger(brugernavn) {
//     try {
//         // Post fordi vi sender data der skal gemmes
//         const response = await fetch("/registrer", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({ brugernavn: brugernavn })
//         });

//         // Parser teksten til et objekt
//         const data = await response.json();

//         // Hvis serveren afviser navnet (fx for kort eller allerede taget),
//         // vises serverens besked i dialogen, og dialogen forbliver åben.
//         if (!response.ok) {
//             warningText.textContent = data.besked;
//             return;
//         }

//         // Alt er godt: gem navnet, ryd feltet og luk dialogen.
//         localStorage.setItem("brugernavn", brugernavn);
//         warningText.textContent = "";
//         inputField.value = "";
//         lockScreen.close();
//         visBrugernavn()

//         //  const greeting = document.querySelector(".text-card h2");
//         // if (greeting) {
//         //     greeting.textContent = "Hej " + brugernavn;
//         // }

//     } catch (error) {
//         console.error("Fejl ved registrering", error);
//         warningText.textContent = "Kunne ikke kontakte serveren.";
//     }
// }

// const brugerNavnEl = document.getElementById("bruger-navn");

// function visBrugernavn() {
//   brugerNavnEl.textContent = localStorage.getItem("brugernavn") || "";
// }

// visBrugernavn();

// const logUd = document.getElementById("log-ud");

// logUd.addEventListener("click", (e) => {
//   e.preventDefault();
//   localStorage.removeItem("brugernavn")
//   location.reload();
// })