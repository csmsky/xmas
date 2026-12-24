
// Christmas midnight in Philippine time (UTC+8)

const christmas = new Date(
  "2026-12-25T00:00:00+08:00"
).getTime();

function updateCountdown() {

  const now = Date.now();
  const distance = christmas - now;

  // When Christmas arrives

  // When Christmas arrives

// When Christmas arrives

if (distance <= 0) {

    // Keep the timer visible at zero
    document.getElementById("days").textContent = "00";
    document.getElementById("hours").textContent = "00";
    document.getElementById("minutes").textContent = "00";
    document.getElementById("seconds").textContent = "00";

    // Reveal the Christmas button
    document.getElementById("christmasButton").hidden = false;

    return;
}
  // Calculate remaining time

  const days = Math.floor(distance / 86400000);

  const hours = Math.floor(
    (distance / 3600000) % 24
  );

  const minutes = Math.floor(
    (distance / 60000) % 60
  );

  const seconds = Math.floor(
    (distance / 1000) % 60
  );

  // Display countdown

  document.getElementById("days").textContent =
    String(days).padStart(2, "0");

  document.getElementById("hours").textContent =
    String(hours).padStart(2, "0");

  document.getElementById("minutes").textContent =
    String(minutes).padStart(2, "0");

  document.getElementById("seconds").textContent =
    String(seconds).padStart(2, "0");

}

// Initialize countdown

updateCountdown();

// Update every second

setInterval(updateCountdown, 1000);

const bgMusic = document.getElementById("bgMusic");

bgMusic.volume = 0.35;

document.addEventListener("click", () => {
    bgMusic.play().catch(() => {});
}, { once: true });

// PART 1 PASSWORD UNLOCK

const partOne = document.getElementById("partOne");
const passwordForm = document.getElementById("passwordForm");
const passwordInput = document.getElementById("partOnePassword");
const passwordError = document.getElementById("passwordError");

// CHANGE THIS TO YOUR OWN PASSWORD
const partOnePassword = "part1";

partOne.classList.add("locked");

passwordForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (passwordInput.value === partOnePassword) {
        partOne.classList.remove("locked");
        partOne.classList.add("unlocked");

        passwordError.classList.remove("show");
        passwordInput.value = "";
    } else {
        passwordError.classList.add("show");
        passwordInput.value = "";
    }
});



/* PART 2 PASSWORD */

const partTwo = document.getElementById("partTwo");
const partTwoForm = document.getElementById("partTwoForm");
const partTwoPassword = document.getElementById("partTwoPassword");
const partTwoError = document.getElementById("partTwoError");

const correctPartTwoPassword = "ridleys";

partTwoForm.addEventListener("submit", function(event) {
    event.preventDefault();

    if (partTwoPassword.value === correctPartTwoPassword) {
        partTwo.classList.remove("locked");
        partTwo.classList.add("unlocked");
        partTwoError.classList.remove("show");
        partTwoPassword.value = "";
    } else {
        partTwoError.classList.add("show");
        partTwoPassword.value = "";
    }
});

/* =================================
   PART 3 PASSWORD
================================= */

const partThree = document.getElementById("partThree");
const partThreeForm = document.getElementById("partThreeForm");
const partThreePassword = document.getElementById("partThreePassword");
const partThreeError = document.getElementById("partThreeError");

const correctPartThreePassword = "flowers";

partThreeForm.addEventListener("submit", function(event) {
    event.preventDefault();

    if (partThreePassword.value === correctPartThreePassword) {

        partThree.classList.remove("locked");
        partThree.classList.add("unlocked");

        partThreeError.classList.remove("show");
        partThreePassword.value = "";

    } else {

        partThreeError.classList.add("show");
        partThreePassword.value = "";

    }
});


/* PART 4 PASSWORD */

const partFour = document.getElementById("partFour");
const partFourForm = document.getElementById("partFourForm");
const partFourPassword = document.getElementById("partFourPassword");
const partFourError = document.getElementById("partFourError");

// CHANGE THIS PASSWORD
const correctPartFourPassword = "bracelet";

partFourForm.addEventListener("submit", function(event) {
    event.preventDefault();

    if (partFourPassword.value === correctPartFourPassword) {

        partFour.classList.remove("locked");
        partFour.classList.add("unlocked");

        partFourError.classList.remove("show");
        partFourPassword.value = "";

    } else {

        partFourError.classList.add("show");
        partFourPassword.value = "";

    }
});


/* PART 5 PASSWORD */

const partFive = document.getElementById("partFive");
const partFiveForm = document.getElementById("partFiveForm");
const partFivePassword = document.getElementById("partFivePassword");
const partFiveError = document.getElementById("partFiveError");

// CHANGE THIS PASSWORD
const correctPartFivePassword = "christmas";

partFiveForm.addEventListener("submit", function(event) {
    event.preventDefault();

    if (partFivePassword.value === correctPartFivePassword) {

        partFive.classList.remove("locked");
        partFive.classList.add("unlocked");

        partFiveError.classList.remove("show");
        partFivePassword.value = "";

    } else {

        partFiveError.classList.add("show");
        partFivePassword.value = "";

    }
});
