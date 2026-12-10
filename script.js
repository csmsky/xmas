
// Christmas midnight in Philippine time (UTC+8)

const christmas = new Date(
  "2026-12-25T00:00:00+08:00"
).getTime();

function updateCountdown() {

  const now = Date.now();
  const distance = christmas - now;

  // When Christmas arrives

  if (distance <= 0) {

    document.getElementById("countdown").innerHTML = `
      <h2 style="
        grid-column: 1 / -1;
        font-family: Fraunces, serif;
        font-weight: normal;
        font-size: 30px;
      ">
        Merry Christmas ♡
      </h2>
    `;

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

const partThreeCorrectPassword = "flowers";

const partThreeForm = document.getElementById("partThreeForm");
const partThreePassword = document.getElementById("partThreePassword");
const partThree = document.getElementById("partThree");
const partThreeContent = document.getElementById("partThreeContent");
const partThreeLock = document.getElementById("partThreeLock");
const partThreeError = document.getElementById("partThreeError");

partThreeForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (partThreePassword.value === partThreeCorrectPassword) {

        partThree.classList.remove("locked");

        partThreeLock.style.display = "none";
        partThreeContent.style.display = "block";

        partThreePassword.value = "";

    } else {

        partThreeError.style.display = "block";
        partThreePassword.value = "";

    }

});