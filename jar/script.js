/* =================================
   ADD OR EDIT YOUR NOTES HERE
================================= */

const notes = [
    "I like how your smile can make an ordinary day feel a little brighter. ♡",

    "I love hearing you talk about the things you're excited about.",

    "I appreciate the little efforts you make, even the ones you probably think go unnoticed.",

    "I like how there's always something new for me to learn about you.",

    "I think your laugh is one of the loveliest sounds.",

    "I appreciate how thoughtful you can be toward the people around you.",

    "I like spending time with you, even when we're not doing anything particularly special.",

    "I love the little stories you share with me. I always enjoy listening.",

    "I admire how you keep showing up and putting effort into the things that matter to you.",

    "I like your little quirks. They make you even more you.",

    "I'm glad I get to know you beyond the things everyone else gets to see.",

    "I appreciate that we're making our own little memories, one day at a time.",

    "I like you."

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

    collectedSection.hidden = openedCount === 0;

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

    allNotesSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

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