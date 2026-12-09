// // ---------- BRUGERREGISTRERING (dialog) ----------
// // NYT: Erstatter den gamle registrerings-formular. Dialogen (#lock-screen) står i index.html.

// const lockScreen = document.getElementById("lock-screen");
// const unlockBtn = document.getElementById("unlock-btn");
// const inputField = document.getElementById("input-field");
// const warningText = document.getElementById("warning-text");
// const loginBtn = document.getElementById("login-btn");


// // NYT: Dialogen vises kun, hvis brugeren IKKE allerede har et navn gemt i localStorage.
// // showModal() låser baggrunden (show() gør ikke).
// if (!localStorage.getItem("brugernavn")) {
//   lockScreen.showModal();
// }

// // NYT: Forhindrer, at dialogen lukkes med Escape-tasten.
// lockScreen.addEventListener("cancel", (e) => e.preventDefault());

// function hentNavnFraFelt() {
//   const brugernavn = inputField.value.trim();

//   if (brugernavn === "") {
//     warningText.textContent = "Du skal skrive et brugernavn";
//     return null;
//   }
//   return brugernavn;
// }


// // NYT: Når brugeren trykker på "Bekræft", tjekkes navnet og sendes til serveren.
// unlockBtn.addEventListener("click", () => {
//   const brugernavn = hentNavnFraFelt();

//   if (brugernavn) sendBruger("/registrer", brugernavn)
// });

// loginBtn.addEventListener("click", () => {
//   const brugernavn = hentNavnFraFelt();
//   if (brugernavn) sendBruger("/login", brugernavn)
// });

// async function sendBruger(url, brugernavn) {
//   try {
//     const response = await fetch(url, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ brugernavn: brugernavn })
//     });

//     const data = await response.json();

//     if (!response.ok) {
//       warningText.textContent = data.besked;
//       return;
//     }

//     localStorage.setItem("brugernavn", data.brugernavn || brugernavn);
//     warningText.textContent = "";
//     inputField.value = "";
//     lockScreen.close();
//     visBrugernavn();

//   } catch (error) {
//     console.error("Fejl ved kontankt til serveren", error);
//     warningText.textContent = "Kunne ikke kontakte serveren.";
//   }
// }

//   // Navn gemt på skærmen

//   const brugerNavnEl = document.getElementById("bruger-navn");

//   function visBrugernavn() {
//     brugerNavnEl.textContent = localStorage.getItem("brugernavn") || "";
//   }

//       visBrugernavn();

//   // LOG UD

//   const logUd = document.getElementById("log-ud");

//   logUd.addEventListener("click", (e) => {
//     e.preventDefault();
//     localStorage.removeItem("brugernavn")
//     location.reload();
// });
