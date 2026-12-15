
const camera = document.getElementById("camera");
const cameraPlaceholder = document.getElementById("cameraPlaceholder");
const cameraStatus = document.getElementById("cameraStatus");

const startCameraButton = document.getElementById("startCamera");
const switchCameraButton = document.getElementById("switchCamera");
const takePhotosButton = document.getElementById("takePhotos");

const countdown = document.getElementById("countdown");
const flash = document.getElementById("flash");

const resultSection = document.getElementById("resultSection");
const photoStrip = document.getElementById("photoStrip");

const downloadButton = document.getElementById("downloadPhoto");
const retakeButton = document.getElementById("retakePhotos");

let cameraStream = null;
let facingMode = "user";
let capturedPhotos = [];
let isTakingPhotos = false;


// WAIT FUNCTION

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


// START CAMERA

async function startCamera() {

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        cameraStatus.textContent =
            "Camera access isn't available. Please open this page using HTTPS in a supported browser.";
        return;
    }

    startCameraButton.disabled = true;
    cameraStatus.textContent = "Opening your camera...";

    try {

        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
        }

        cameraStream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: {
                facingMode: { ideal: facingMode },
                width: { ideal: 1280 },
                height: { ideal: 960 }
            }
        });

        camera.srcObject = cameraStream;

        await camera.play();

        camera.style.display = "block";
        cameraPlaceholder.hidden = true;

        cameraStatus.textContent = "Camera is ready! Smileee ♡";

        startCameraButton.textContent = "Camera Ready ♡";
        switchCameraButton.disabled = false;
        takePhotosButton.disabled = false;

    } catch (error) {

        console.error(error);

        cameraStatus.textContent =
            "Couldn't open the camera. Please check your browser permissions.";

        startCameraButton.disabled = false;
        startCameraButton.textContent = "Try Again ♡";
    }
}


// SWITCH FRONT / BACK CAMERA

async function switchCamera() {

    if (isTakingPhotos) return;

    facingMode = facingMode === "user" ? "environment" : "user";

    await startCamera();
}


// CAPTURE ONE PHOTO

function capturePhoto() {

    const canvas = document.createElement("canvas");

    const width = camera.videoWidth;
    const height = camera.videoHeight;

    if (!width || !height) {
        throw new Error("Camera is not ready yet.");
    }

    const targetRatio = 4 / 3;

    let sourceX = 0;
    let sourceY = 0;
    let sourceWidth = width;
    let sourceHeight = height;

    if (width / height > targetRatio) {
        sourceWidth = height * targetRatio;
        sourceX = (width - sourceWidth) / 2;
    } else {
        sourceHeight = width / targetRatio;
        sourceY = (height - sourceHeight) / 2;
    }

    canvas.width = 720;
    canvas.height = 540;

    const context = canvas.getContext("2d");

    // Mirror front camera pictures.
    if (facingMode === "user") {
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
    }

    context.drawImage(
        camera,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        0,
        0,
        canvas.width,
        canvas.height
    );

    return canvas;
}


// COUNTDOWN

async function runCountdown() {

    for (let number = 3; number >= 1; number--) {

        countdown.hidden = false;
        countdown.textContent = number;

        await wait(1000);
    }

    countdown.textContent = "♡";

    await wait(300);

    countdown.hidden = true;
}


// FLASH ANIMATION

async function triggerFlash() {

    flash.classList.remove("active");

    void flash.offsetWidth;

    flash.classList.add("active");

    await wait(350);
}


// TAKE FOUR PHOTOS

async function takePhotos() {

    if (isTakingPhotos || !cameraStream) return;

    isTakingPhotos = true;

    capturedPhotos = [];

    takePhotosButton.disabled = true;
    switchCameraButton.disabled = true;
    startCameraButton.disabled = true;

    resultSection.hidden = true;

    try {

        for (let i = 0; i < 4; i++) {

            cameraStatus.textContent =
                `Picture ${i + 1} of 4... Get ready!`;

            await runCountdown();

            await triggerFlash();

            capturedPhotos.push(capturePhoto());

            await wait(700);
        }

        createPhotoStrip();

        resultSection.hidden = false;

        cameraStatus.textContent =
            "All four pictures captured! Your photo strip is ready ♡";

        resultSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {

        console.error(error);

        cameraStatus.textContent =
            "Something went wrong while taking pictures. Please try again.";

    } finally {

        isTakingPhotos = false;

        takePhotosButton.disabled = false;
        switchCameraButton.disabled = false;
        startCameraButton.disabled = false;
    }
}


// CREATE THE PHOTO STRIP

function createPhotoStrip() {

    const context = photoStrip.getContext("2d");

    const stripWidth = 760;
    const photoWidth = 660;
    const photoHeight = 495;

    const leftMargin = 50;
    const topMargin = 180;
    const photoGap = 24;

    const stripHeight =
        topMargin +
        (photoHeight * 4) +
        (photoGap * 3) +
        170;

    photoStrip.width = stripWidth;
    photoStrip.height = stripHeight;

    // Background

    context.fillStyle = "#fffaf0";
    context.fillRect(0, 0, stripWidth, stripHeight);

    // Header

    context.fillStyle = "#765c50";
    context.textAlign = "center";

    context.font = "42px Georgia";
    context.fillText("A Little Photobooth ♡", stripWidth / 2, 75);

    context.fillStyle = "#ad9481";
    context.font = "18px Arial";
    context.fillText("a little moment for keeps", stripWidth / 2, 115);

    // Photos

    capturedPhotos.forEach((photo, index) => {

        const y = topMargin + index * (photoHeight + photoGap);

        context.fillStyle = "#ffffff";

        context.fillRect(
            leftMargin - 10,
            y - 10,
            photoWidth + 20,
            photoHeight + 20
        );

        context.drawImage(
            photo,
            leftMargin,
            y,
            photoWidth,
            photoHeight
        );
    });

    // Footer

    context.fillStyle = "#87695b";
    context.font = "28px Georgia";

    context.fillText(
        "Thank you for this little moment ♡",
        stripWidth / 2,
        stripHeight - 75
    );

    context.fillStyle = "#b39b89";
    context.font = "15px Arial";

    context.fillText(
        "FOR A LITTLE MEMORY",
        stripWidth / 2,
        stripHeight - 40
    );
}


// DOWNLOAD PHOTO STRIP

function downloadPhoto() {

    if (!capturedPhotos.length) return;

    photoStrip.toBlob(blob => {

        if (!blob) {
            alert("Couldn't prepare your photo. Please try again.");
            return;
        }

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "a-little-photobooth.png";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 10000);

    }, "image/png");
}


// TAKE ANOTHER SET

function retakePhotos() {

    if (isTakingPhotos) return;

    capturedPhotos = [];

    resultSection.hidden = true;

    photoStrip.width = 0;
    photoStrip.height = 0;

    cameraStatus.textContent = "Ready for another set? ♡";

    takePhotosButton.disabled = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// BUTTON EVENTS

startCameraButton.addEventListener("click", startCamera);

switchCameraButton.addEventListener("click", switchCamera);

takePhotosButton.addEventListener("click", takePhotos);

downloadButton.addEventListener("click", downloadPhoto);

retakeButton.addEventListener("click", retakePhotos);


// CLEAN UP CAMERA WHEN LEAVING

window.addEventListener("pagehide", () => {

    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
    }

});
