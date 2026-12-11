/* =================================
   ADD OR EDIT YOUR NOTES HERE
================================= */

const notes = [
    "I likee yourr smileeee.",

    "I lovee when you talkk about things na excitedd or passionate aboutt.",

    "I like that I always got to learn something new aboutt youuu.",

    "I reallyyy lovee seeing youu laugh or just happyy lang in general.",

    "I appreciate how positivee youu aree.",

    "I like spending time with you, hours felt likee minutess HASAHAHAHA.",

    "I loveee listeningg to youu kaya tell meee everythingg you wantt to shareee.",

    "I love that youu always show up for yourselff.",

    "I'm glad na I get to know youu more and more everydayy.",

    "I appreciate na we aree making our own little memories togetherr, one momentt at a time.",

    "I just love you more when you're youu.",

    "I like it that somehow, we are getting comfortable with each other.",

    "I lovee how good of an energy youu aree.",

    "I appreciatee rin na you are willing to listen and communicate things espcially with mee :>",

    "You made me realize things about me thatt I didn't knoww, and I will always be grateful for thatt.",

    "I appreciatee how you make efforts to understand things, even when they're not always easyyy.",

    "Thankk youu for allowing mee to knoww your different sides.",

    "I really hopee you're the target my arrow was destinedd forr.",

    "Continuee being the best version of yourself, andd heree langg mee to supportt youuu.",

    "my Aphrodite :P"

    // ADD MORE NOTES BELOW
    // Just add a comma after the previous note and write another message.
];


/* =================================
   ELEMENTS
================================= */

const jarButton = document.getElementById("jarButton");
const jarInstruction = document.getElementById("jarInstruction");

const noteArea = document.getElementById("noteArea");
const floatingNote = document.getElementById("floatingNote");
const foldedPaper = document.getElementById("foldedPaper");

const noteText = document.getElementById("noteText");
const noteNumber = document.getElementById("noteNumber");
const noteCounter = document.getElementById("noteCounter");

const collectedSection = document.getElementById("collectedSection");
const collectedNotes = document.getElementById("collectedNotes");

const finalNote = document.getElementById("finalNote");

const revealAllButton = document.getElementById("revealAllButton");
const allNotesSection = document.getElementById("allNotesSection");
const allNotesList = document.getElementById("allNotesList");


/* =================================
   RANDOM NOTE ORDER
================================= */

function shuffleNotes() {
    const order = notes.map((_, index) => index);

    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [order[i], order[j]] = [order[j], order[i]];
    }

    return order;
}

let noteOrder = shuffleNotes();
let openedNotes = [];
let hasRevealedAll = false;


/* =================================
   BUILD TEMPORARY COLLECTION
================================= */

function updateCollection() {

    collectedNotes.innerHTML = "";

    openedNotes.forEach((noteIndex, index) => {

        const card = document.createElement("div");
        card.className = "collected-note-card";

        const number = document.createElement("p");
        number.className = "collected-note-number";
        number.textContent =
            `NO. ${String(index + 1).padStart(2, "0")}`;

        const message = document.createElement("p");
        message.className = "collected-note-text";
        message.textContent = notes[noteIndex];

        card.appendChild(number);
        card.appendChild(message);

        collectedNotes.appendChild(card);
    });

    const openedCount = openedNotes.length;
    const totalNotes = notes.length;

    noteCounter.textContent =
        `${openedCount} of ${totalNotes} little notes opened`;

    collectedSection.hidden =
        openedCount === 0 || hasRevealedAll;

    finalNote.hidden = openedCount < totalNotes;
}


/* =================================
   REPLAY PAPER ANIMATION
================================= */

function restartNoteAnimation() {

    const animatedElements = [
        floatingNote,
        foldedPaper,
        floatingNote.querySelector(".opened-paper")
    ];

    animatedElements.forEach(element => {
        element.style.animation = "none";
        void element.offsetHeight;
        element.style.animation = "";
    });
}


/* =================================
   OPEN NEXT NOTE
================================= */

function openNote() {

    if (hasRevealedAll) return;

    if (!noteArea.hidden) return;

    const nextIndex = noteOrder.find(
        index => !openedNotes.includes(index)
    );

    if (nextIndex === undefined) {

        jarInstruction.textContent =
            "You've opened them all. Read them again below ♡";

        updateCollection();
        return;
    }

    openedNotes.push(nextIndex);

    noteText.textContent = notes[nextIndex];

    noteNumber.textContent =
        `NO. ${String(openedNotes.length).padStart(2, "0")}`;

    noteArea.hidden = false;

    restartNoteAnimation();

    jarInstruction.textContent =
        "Here's a little something for you ♡";

    updateCollection();
}


/* =================================
   JAR CLICK
================================= */

jarButton.addEventListener("click", openNote);


/* =================================
   CLOSE NOTE
================================= */

function closeNote() {

    noteArea.hidden = true;

    if (openedNotes.length < notes.length) {

        jarInstruction.textContent =
            "Tap the jar for another little note ♡";

    } else {

        jarInstruction.textContent =
            "You've opened every little note ♡";

    }
}

noteArea.addEventListener("click", function(event) {

    if (event.target === noteArea) {
        closeNote();
    }

});


/* CLOSE WITH ESCAPE */

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape" && !noteArea.hidden) {
        closeNote();
    }

});


/* =================================
   REVEAL ALL NOTES
================================= */

function revealAllNotes() {

    hasRevealedAll = true;

    // Close any currently open note
    noteArea.hidden = true;

    // Mark every note as opened
    openedNotes = notes.map((_, index) => index);

    // Update counter and reveal final note
    updateCollection();

    // Hide temporary collection to prevent duplicates
    collectedSection.hidden = true;

    // Build all notes in original order
    allNotesList.innerHTML = "";

    notes.forEach((note, index) => {

        const card = document.createElement("div");
        card.className = "collected-note-card";

        const number = document.createElement("p");
        number.className = "collected-note-number";
        number.textContent =
            `NO. ${String(index + 1).padStart(2, "0")}`;

        const message = document.createElement("p");
        message.className = "collected-note-text";
        message.textContent = note;

        card.appendChild(number);
        card.appendChild(message);

        allNotesList.appendChild(card);
    });

    allNotesSection.hidden = false;

    revealAllButton.textContent = "Hide the little things ♡";

    jarInstruction.textContent =
        "You've opened them all. Enjoy every little thing ♡";

    allNotesSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


/* =================================
   REVEAL ALL BUTTON
================================= */

revealAllButton.addEventListener("click", function() {

    if (allNotesSection.hidden) {

        revealAllNotes();

    } else {

        allNotesSection.hidden = true;

        revealAllButton.textContent =
            "Reveal all the little things ♡";

    }

});


/* =================================
   INITIALIZE PAGE
================================= */

updateCollection();

jarInstruction.textContent =
    "Tap the jar to pick a little note ♡";

noteCounter.textContent =
    `0 of ${notes.length} little notes opened`;