
const songs = [
    {
        title: "Effortlessly",
        artist: "Io-1, Samantha Davidson",
        note: "Reminds me of the first time we actually consistently talked and got to know each other.",
        spotifyId: "0214OvLHZT4NSJ0gj9N5f3",
        cover: "../assets/spotify/first.jpg"
    },
    {
        title: "By Your Side",
        artist: "Jereena Montemayor, Joshua Malilay",
        note: "Song says it all ♡.",
        spotifyId: "4uwlrwosITj6dxxu1ZWETH",
        cover: "../assets/spotify/second.jpg"
    },
    {
        title: "Through the Years",
        artist: "Kenny Rogers",
        note: "Future hold uncertain, pero I hope its with you.",
        spotifyId: "6Rk2hVIgI9Fh6hvZT6n0ky",
        cover: "../assets/spotify/third.jpg"
    }
];

const songList = document.getElementById("songList");
const songCount = document.getElementById("songCount");

const currentSong = document.getElementById("currentSong");
const currentArtist = document.getElementById("currentArtist");
const currentNote = document.getElementById("currentNote");

const vinyl = document.getElementById("vinyl");
const vinylLabel = document.getElementById("vinylLabel");
const trackEmbed = document.getElementById("trackEmbed");

function displaySongs() {
    songList.innerHTML = "";

    songCount.textContent =
        String(songs.length).padStart(2, "0") + " SONGS";

    songs.forEach((song, index) => {
        const item = document.createElement("div");
        item.className = "song-item";

        const number = document.createElement("span");
        number.className = "song-number";
        number.textContent = String(index + 1).padStart(2, "0");

        const details = document.createElement("div");
        details.className = "song-details";

        const title = document.createElement("h3");
        title.textContent = song.title;

        const artist = document.createElement("p");
        artist.textContent = song.artist;

        details.append(title, artist);

        const arrow = document.createElement("span");
        arrow.className = "song-arrow";
        arrow.textContent = "♡";

        item.append(number, details, arrow);

        item.addEventListener("click", () => {
            selectSong(index);
        });

        songList.appendChild(item);
    });
}

function selectSong(index) {
    const song = songs[index];

    currentSong.textContent = song.title;
    currentArtist.textContent = song.artist;
    currentNote.textContent = song.note;

    // CHANGE VINYL COVER ART

    if (song.cover) {
        const cover = document.createElement("img");

        cover.src = song.cover;
        cover.alt = song.title + " cover art";

        cover.onerror = () => {
            vinylLabel.innerHTML = `
                <span class="vinyl-label-title">For You</span>
                <span class="vinyl-label-heart">♡</span>
            `;
        };

        vinylLabel.replaceChildren(cover);
    }

    // HIGHLIGHT SELECTED SONG

    document.querySelectorAll(".song-item").forEach((item, i) => {
        item.classList.toggle("active", i === index);
    });

    // SPIN THE VINYL

    vinyl.classList.remove("spinning");
    void vinyl.offsetWidth;
    vinyl.classList.add("spinning");

    // LOAD INDIVIDUAL SPOTIFY PLAYER

    if (song.spotifyId && /^[A-Za-z0-9]+$/.test(song.spotifyId)) {
        trackEmbed.innerHTML = `
            <iframe
                title="Spotify player for ${song.title}"
                src="https://open.spotify.com/embed/track/${song.spotifyId}?utm_source=generator&theme=0"
                width="100%"
                height="152"
                frameborder="0"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy">
            </iframe>
        `;
    } else {
        trackEmbed.innerHTML = `
            <p class="track-placeholder">
                Add this song's Spotify track ID to enable playback ♡
            </p>
        `;
    }
}

displaySongs();



/* FINAL TRACK */
const revealFinal = document.getElementById("revealFinal");
const finalMessage = document.getElementById("finalMessage");
const finalSongAudio = document.getElementById("finalSongAudio");
const finalRecord = document.querySelector(".final-record");

revealFinal.addEventListener("click", () => {
    finalMessage.classList.add("show");
    revealFinal.textContent = "The last record ♡";
    revealFinal.disabled = true;

    finalSongAudio.play().catch(() => {
        // She can press play manually.
    });
});

finalSongAudio.addEventListener("play", () => {
    finalRecord.classList.add("playing");
});

finalSongAudio.addEventListener("pause", () => {
    finalRecord.classList.remove("playing");
});

finalSongAudio.addEventListener("ended", () => {
    finalRecord.classList.remove("playing");
});