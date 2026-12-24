const memories = {
    "2026-09-04": {
        title: "Where It All Started ♡",
        caption: "September 4, 2026 — our very first chat.",
        type: "start"
    },
    "2026-09-20": {
        title: "Our First Date",
        caption: "Our first gym and coffee date hehe."
    },
    "2026-09-21": {
        title: "Second Date",
        caption: "Another coffee and gym date, already?"
    },
    "2026-09-25": {
        title: "A Quick Meetup",
        caption: "Even the quick little moments count."
    },
    "2026-09-28": {
        title: "Kopitiam Cafe",
        caption: "A little cafe date to remember."
    },
    "2026-10-16": {
        title: "Coffee and Gym",
        caption: "Another day spent together."
    },
    "2026-10-19": {
        title: "Morning Date",
        caption: "A morning made a little better."
    },
    "2026-10-31": {
        title: "Movie Date",
        caption: "A movie date with you."
    },
    "2026-11-04": {
        title: "Late Night Date",
        caption: "Gym and coffee, even late at night."
    },
    "2026-11-05": {
        title: "Malamaya Break",
        caption: "Absent worth doing. eme"
    },
    "2026-11-17": {
        title: "A Special Day ♡",
        caption: "The day I officially became your suitor. A day I want to remember.",
        type: "milestone"
    },
    "2026-11-19": {
        title: "Burger Date",
        caption: "A little burger date hehe."
    },
    "2026-11-22": {
        title: "Coffee and Gym",
        caption: "More little moments together."
    },
    "2026-12-01": {
        title: "Zona Uno",
        caption: "Kain tayo hehe."
    },
    "2026-12-06": {
        title: "SunDate",
        caption: "A sunny little date together."
    },
     "2026-12-11": {
        title: "Quick Out with Vina",
        caption: "Tugawe before Batangas :P"
    },
    "2026-12-15": {
        title: "Km.eight Coffee Date",
        caption: "😘"
    },
    "2026-12-17": {
        title: "Quick Sponti Coffee",
        caption: "Don't matter how short, as long as we're together."
    },
    "2026-12-20": {
        title: "Early Christmas Date",
        caption: "First Chirstmas with youu :>"
    },
    "2026-12-21": {
        title: "Night Date",
        caption: "Chill date before uwi Tagkawayan :(("
    }
};

const monthNames = [
    "September",
    "October",
    "November",
    "December"
];

let currentMonth = 8; // September (0 = January)
let currentYear = 2026;

let photoList = [];
let currentPhoto = 0;

const calendarDays = document.getElementById("calendarDays");
const monthTitle = document.getElementById("monthTitle");

const overlay = document.getElementById("memoryOverlay");
const memoryTitle = document.getElementById("memoryTitle");
const memoryCaption = document.getElementById("memoryCaption");
const memoryTag = document.getElementById("memoryTag");

const memoryPhoto = document.getElementById("memoryPhoto");
const photoPlaceholder = document.getElementById("photoPlaceholder");
const photoCounter = document.getElementById("photoCounter");

const prevPhoto = document.getElementById("prevPhoto");
const nextPhoto = document.getElementById("nextPhoto");

function formatDate(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function renderCalendar() {
    calendarDays.innerHTML = "";

    monthTitle.textContent = `${monthNames[currentMonth - 8]} ${currentYear}`;

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "day empty";
        calendarDays.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = formatDate(currentYear, currentMonth, day);
        const memory = memories[dateKey];

        const button = document.createElement("button");
        button.className = "day";
        button.textContent = day;

        if (memory) {
            button.classList.add("has-memory");

            if (memory.type === "start") {
                button.classList.add("start-day");
            } else if (memory.type === "milestone") {
                button.classList.add("milestone");
            }

            const marker = document.createElement("span");
            marker.className = memory.type ? "special-mark" : "heart";
            marker.textContent =
                memory.type === "start" ? "START" :
                memory.type === "milestone" ? "♡" : "♥";

            button.appendChild(marker);
            button.setAttribute("aria-label", memory.title);
            button.addEventListener("click", () => openMemory(dateKey));
        }

        calendarDays.appendChild(button);
    }

    document.getElementById("prevMonth").disabled = currentMonth === 8;
    document.getElementById("nextMonth").disabled = currentMonth === 11;
}

function changeMonth(direction) {
    currentMonth += direction;

    if (currentMonth < 8) currentMonth = 8;
    if (currentMonth > 11) currentMonth = 11;

    renderCalendar();
}

document.getElementById("prevMonth").addEventListener("click", () => changeMonth(-1));
document.getElementById("nextMonth").addEventListener("click", () => changeMonth(1));

async function loadPhotos() {
    try {
        const response = await fetch("memories.json");

        if (!response.ok) {
            throw new Error("No memories.json found yet");
        }

        return await response.json();
    } catch (error) {
        console.log("Photo list not generated yet. Calendar will still work.");
        return {};
    }
}

async function openMemory(dateKey) {
    const memory = memories[dateKey];

    memoryTitle.textContent = memory.title;
    memoryCaption.textContent = memory.caption;

    memoryTag.textContent =
        memory.type === "start" ? "WHERE IT ALL BEGAN" :
        memory.type === "milestone" ? "A SPECIAL MILESTONE" :
        "A LITTLE MEMORY";

    photoList = window.memoryPhotos?.[dateKey] || [];
    currentPhoto = 0;

    updatePhoto();

    overlay.classList.add("show");
    document.body.style.overflow = "hidden";
}

function updatePhoto() {
    const hasPhotos = photoList.length > 0;

    memoryPhoto.classList.toggle("visible", hasPhotos);
    photoPlaceholder.style.display = hasPhotos ? "none" : "block";

    if (hasPhotos) {
        memoryPhoto.src = photoList[currentPhoto];
        photoCounter.textContent = `${currentPhoto + 1} of ${photoList.length}`;
    } else {
        memoryPhoto.removeAttribute("src");
        photoCounter.textContent = "Photos coming soon ♡";
    }

    prevPhoto.disabled = !hasPhotos || currentPhoto === 0;
    nextPhoto.disabled = !hasPhotos || currentPhoto === photoList.length - 1;
}

prevPhoto.addEventListener("click", () => {
    if (currentPhoto > 0) {
        currentPhoto--;
        updatePhoto();
    }
});

nextPhoto.addEventListener("click", () => {
    if (currentPhoto < photoList.length - 1) {
        currentPhoto++;
        updatePhoto();
    }
});

function closeMemory() {
    overlay.classList.remove("show");
    document.body.style.overflow = "";
}

document.getElementById("closeMemory").addEventListener("click", closeMemory);

overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeMemory();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMemory();

    if (overlay.classList.contains("show")) {
        if (event.key === "ArrowLeft" && currentPhoto > 0) {
            currentPhoto--;
            updatePhoto();
        }

        if (event.key === "ArrowRight" && currentPhoto < photoList.length - 1) {
            currentPhoto++;
            updatePhoto();
        }
    }
});

// Swipe support for phones
let touchStartX = 0;

document.querySelector(".photo-frame").addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].screenX;
}, { passive: true });

document.querySelector(".photo-frame").addEventListener("touchend", (event) => {
    const touchEndX = event.changedTouches[0].screenX;
    const difference = touchStartX - touchEndX;

    if (Math.abs(difference) < 45) return;

    if (difference > 0 && currentPhoto < photoList.length - 1) {
        currentPhoto++;
    } else if (difference < 0 && currentPhoto > 0) {
        currentPhoto--;
    }

    updatePhoto();
}, { passive: true });

async function initializeCalendar() {
    window.memoryPhotos = await loadPhotos();
    renderCalendar();
}

initializeCalendar();