// Login og registrering. Viser dialogen, sender brugernavnet til serveren,
// husker brugeren i localStorage og viser navnet i sidebaren.
// Filen er et almindeligt script (ikke et modul) og indlæses før main.js.
//
// Afhænger af:
//   index.html  - #lock-screen, #unlock-btn, #login-btn, #input-field, #warning-text,
//                 #bruger-navn og #log-ud
//   server.js   - POST /registrer og POST /login
//
// Bruges af:
//   index.html  - <script src="script.js">

// ---------- BRUGERREGISTRERING (dialog) ----------
// NYT: Erstatter den gamle registrerings-formular. Dialogen (#lock-screen) står i index.html.

const lockScreen = document.getElementById("lock-screen");
const unlockBtn = document.getElementById("unlock-btn");
const inputField = document.getElementById("input-field");
const warningText = document.getElementById("warning-text");
const loginBtn = document.getElementById("login-btn");


// Dialogen vises kun, hvis brugeren IKKE allerede har et navn gemt i localStorage.
// showModal() låser baggrunden (show() gør ikke).
if (!localStorage.getItem("brugernavn")) {
  lockScreen.showModal();
}

// Forhindrer, at dialogen lukkes med Escape-tasten.
lockScreen.addEventListener("cancel", (e) => e.preventDefault());

// Henter navnet fra feltet uden mellemrum i enderne. Er feltet tomt, vises en advarsel,
// og funktionen giver null, så navnet ikke bliver sendt.
function hentNavnFraFelt() {
  const brugernavn = inputField.value.trim();

  if (brugernavn === "") {
    warningText.textContent = "Du skal skrive et brugernavn";
    return null;
  }
  return brugernavn;
}


// Når brugeren trykker på "Bekræft", tjekkes navnet og sendes til serveren.
unlockBtn.addEventListener("click", () => {
  const brugernavn = hentNavnFraFelt();

  if (brugernavn) sendBruger("/registrer", brugernavn)
});

loginBtn.addEventListener("click", () => {
  const brugernavn = hentNavnFraFelt();
  if (brugernavn) sendBruger("/login", brugernavn)
});

// Sender brugernavnet til serveren (/registrer eller /login). Svarer serveren med en fejl,
// vises beskeden i dialogen. Ellers gemmes navnet i localStorage, dialogen lukkes,
// og navnet vises i sidebaren.
async function sendBruger(url, brugernavn) {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ brugernavn: brugernavn })
    });

    const data = await response.json();

    if (!response.ok) {
      warningText.textContent = data.besked;
      return;
    }

    localStorage.setItem("brugernavn", data.brugernavn || brugernavn);
    warningText.textContent = "";
    inputField.value = "";
    lockScreen.close();
    visBrugernavn();

  } catch (error) {
    console.error("Fejl ved kontankt til serveren", error);
    warningText.textContent = "Kunne ikke kontakte serveren.";
  }
}

// ---------- NAVN PÅ SKÆRMEN ----------
// Viser det gemte brugernavn i sidebaren ("Logget ind som ...").
// Kaldes, når siden starter, og igen efter login.
  const brugerNavnEl = document.getElementById("bruger-navn");

  function visBrugernavn() {
    brugerNavnEl.textContent = localStorage.getItem("brugernavn") || "";
  }
      visBrugernavn();

// ---------- LOG UD ----------
// Sletter navnet fra localStorage og genindlæser siden, så login-dialogen vises igen.

  const logUd = document.getElementById("log-ud");

  logUd.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem("brugernavn")
    location.reload();
});
