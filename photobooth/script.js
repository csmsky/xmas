
const camera = document.getElementById("camera");
const cameraPlaceholder = document.getElementById("cameraPlaceholder");
const cameraStatus = document.getElementById("cameraStatus");

const startCameraButton = document.getElementById("startCamera");
const switchCameraButton = document.getElementById("switchCamera");

const zoom05Button = document.getElementById("zoom05");
const zoom1Button = document.getElementById("zoom1");

const takePhotosButton = document.getElementById("takePhotos");
const captureButtonText = document.getElementById("captureButtonText");

const flash = document.getElementById("flash");

const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

const printingSection = document.getElementById("printingSection");
const printerLight = document.getElementById("printerLight");
const printingStatus = document.getElementById("printingStatus");
const printingCaption = document.getElementById("printingCaption");

const resultSection = document.getElementById("resultSection");

const photoStrip = document.getElementById("photoStrip");
const photoStripPreview = document.getElementById("photoStripPreview");

const downloadButton = document.getElementById("downloadPhoto");
const retakeButton = document.getElementById("retakePhotos");

let cameraStream = null;
let facingMode = "environment";
let selectedZoom = "0.5";
let capturedPhotos = [];
let isPrinting = false;
let isCapturing = false;
let usingFallbackCamera = false;


// HELPERS

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


// CAMERA DEVICE DISCOVERY

async function findUltraWideCamera() {

    try {

        const devices = await navigator.mediaDevices.enumerateDevices();

        const cameras = devices.filter(device =>
            device.kind === "videoinput"
        );

        const ultraWide = cameras.find(device => {

            const label = device.label.toLowerCase();

            return (
                label.includes("ultra wide") ||
                label.includes("ultrawide") ||
                label.includes("0.5") ||
                label.includes("0,5")
            );

        });

        return ultraWide || null;

    } catch (error) {

        console.warn("Could not inspect camera devices:", error);

        return null;
    }
}


// OPEN CAMERA

async function startCamera() {

    if (!navigator.mediaDevices?.getUserMedia) {

        cameraStatus.textContent =
            "Camera access needs HTTPS and a supported browser.";

        return;
    }

    startCameraButton.disabled = true;
    cameraStatus.textContent = "Opening your camera...";

    try {

        if (cameraStream) {

            cameraStream.getTracks().forEach(track => track.stop());

            cameraStream = null;
        }

        let constraints = {
            audio: false,
            video: {
                facingMode: { ideal: facingMode },
                width: { ideal: 1280 },
                height: { ideal: 960 }
            }
        };

        usingFallbackCamera = false;

        // Try selecting the ultrawide camera when requested.

        if (facingMode === "environment" && selectedZoom === "0.5") {

            const ultraWide = await findUltraWideCamera();

            if (ultraWide) {

                constraints.video = {
                    deviceId: { exact: ultraWide.deviceId },
                    width: { ideal: 1280 },
                    height: { ideal: 960 }
                };

            } else {

                usingFallbackCamera = true;

            }
        }

        try {

            cameraStream = await navigator.mediaDevices.getUserMedia(
                constraints
            );

        } catch (error) {

            // Fall back to the regular camera if ultrawide selection fails.

            if (selectedZoom === "0.5" && facingMode === "environment") {

                usingFallbackCamera = true;

                cameraStream = await navigator.mediaDevices.getUserMedia({
                    audio: false,
                    video: {
                        facingMode: { ideal: "environment" },
                        width: { ideal: 1280 },
                        height: { ideal: 960 }
                    }
                });

            } else {

                throw error;
            }
        }

        camera.srcObject = cameraStream;

        await camera.play();

        camera.style.display = "block";

        camera.classList.toggle(
            "front-camera",
            facingMode === "user"
        );

        cameraPlaceholder.hidden = true;

        switchCameraButton.disabled = false;
        takePhotosButton.disabled = false;

        zoom05Button.disabled = facingMode === "user";
        zoom1Button.disabled = facingMode === "user";

        updateZoomButtons();

        startCameraButton.textContent = "Camera Ready ♡";

        if (usingFallbackCamera) {

            cameraStatus.textContent =
                "Your phone doesn't expose its 0.5x lens here, so the regular camera is being used.";

        } else {

            cameraStatus.textContent =
                facingMode === "user"
                    ? "Front camera ready! ♡"
                    : selectedZoom === "0.5"
                        ? "0.5x camera ready! ♡"
                        : "1x camera ready! ♡";
        }

    } catch (error) {

        console.error(error);

        cameraStatus.textContent =
            "Couldn't open the camera. Please check your browser permissions.";

        startCameraButton.textContent = "Try Again ♡";

    } finally {

        startCameraButton.disabled = false;
    }
}


// ZOOM SELECTOR

function updateZoomButtons() {

    zoom05Button.classList.toggle(
        "active",
        selectedZoom === "0.5"
    );

    zoom1Button.classList.toggle(
        "active",
        selectedZoom === "1"
    );
}


async function selectZoom(value) {

    if (isCapturing || isPrinting) return;
    if (facingMode !== "environment") return;

    selectedZoom = value;

    updateZoomButtons();

    await startCamera();
}


// SWITCH FRONT / BACK CAMERA

async function switchCamera() {

    if (isCapturing || isPrinting) return;

    facingMode =
        facingMode === "user"
            ? "environment"
            : "user";

    await startCamera();
}


// CAPTURE PHOTO

function capturePhoto() {

    const canvas = document.createElement("canvas");

    const width = camera.videoWidth;
    const height = camera.videoHeight;

    if (!width || !height) {
        throw new Error("Camera is not ready.");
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


// FLASH

async function triggerFlash() {

    flash.classList.remove("active");

    void flash.offsetWidth;

    flash.classList.add("active");

    await wait(300);
}


// MANUAL PHOTO CAPTURE

async function takePhoto() {

    if (isCapturing || isPrinting || !cameraStream) return;

    isCapturing = true;
    takePhotosButton.disabled = true;

    try {

        const photo = capturePhoto();

        capturedPhotos.push(photo);

        const count = capturedPhotos.length;

        await triggerFlash();

        progressFill.style.width = `${count * 25}%`;

        progressText.textContent =
            `${count} of 4 photos taken`;

        if (count < 4) {

            captureButtonText.textContent =
                `Take Photo ${count + 1} of 4`;

            cameraStatus.textContent =
                `Photo ${count} captured! Take your time for the next one ♡`;

            takePhotosButton.disabled = false;

        } else {

            captureButtonText.textContent =
                "All photos captured!";

            cameraStatus.textContent =
                "That's all four! Preparing your photo strip... ♡";

            await wait(500);

            await printPhotoStrip();
        }

    } catch (error) {

        console.error(error);

        cameraStatus.textContent =
            "Couldn't capture that photo. Please try again.";

        takePhotosButton.disabled = false;

    } finally {

        isCapturing = false;
    }
}


// CREATE VINTAGE STRIP

function createPhotoStrip() {

    const context = photoStrip.getContext("2d");

    const stripWidth = 760;
    const photoWidth = 640;
    const photoHeight = 480;

    const leftMargin = 60;
    const topMargin = 220;
    const photoGap = 32;

    const stripHeight =
        topMargin +
        (photoHeight * 4) +
        (photoGap * 3) +
        250;

    photoStrip.width = stripWidth;
    photoStrip.height = stripHeight;

    context.fillStyle = "#f7f0e4";
    context.fillRect(0, 0, stripWidth, stripHeight);

    // PAPER TEXTURE

    for (let i = 0; i < 4500; i++) {

        const x = Math.random() * stripWidth;
        const y = Math.random() * stripHeight;

        context.fillStyle =
            Math.random() > 0.5
                ? "rgba(135, 105, 80, 0.045)"
                : "rgba(255, 255, 255, 0.20)";

        context.fillRect(x, y, 2, 2);
    }

    // HEADER

    context.textAlign = "center";

    context.fillStyle = "#a18570";
    context.font = "italic 23px Georgia";

    context.fillText(
        "a collection of little moments",
        stripWidth / 2,
        65
    );

    context.fillStyle = "#654d41";
    context.font = "48px Georgia";

    context.fillText(
        "Photobooth",
        stripWidth / 2,
        125
    );

    context.fillStyle = "#a18570";
    context.font = "21px Georgia";

    context.fillText(
        "♡  FOUR LITTLE MEMORIES  ♡",
        stripWidth / 2,
        165
    );

    context.strokeStyle = "#d6c2a9";
    context.lineWidth = 2;

    context.beginPath();
    context.moveTo(100, 185);
    context.lineTo(660, 185);
    context.stroke();

    // FOUR PHOTOS

    capturedPhotos.forEach((photo, index) => {

        const y = topMargin + index * (photoHeight + photoGap);

        context.fillStyle = "#fffdf8";

        context.fillRect(
            leftMargin - 12,
            y - 12,
            photoWidth + 24,
            photoHeight + 24
        );

        context.drawImage(
            photo,
            leftMargin,
            y,
            photoWidth,
            photoHeight
        );

        context.fillStyle = "#a18570";
        context.textAlign = "right";
        context.font = "italic 17px Georgia";

        context.fillText(
            `0${index + 1}`,
            leftMargin + photoWidth - 5,
            y + photoHeight - 12
        );
    });

    // FOOTER

    const footerY = stripHeight - 180;

    context.strokeStyle = "#d6c2a9";
    context.lineWidth = 2;

    context.beginPath();
    context.moveTo(100, footerY);
    context.lineTo(660, footerY);
    context.stroke();

    context.textAlign = "center";

    context.fillStyle = "#765c4d";
    context.font = "italic 32px Georgia";

    context.fillText(
        "a little moment to keep ♡",
        stripWidth / 2,
        footerY + 65
    );

    context.fillStyle = "#a18570";
    context.font = "18px Georgia";

    context.fillText(
        "MADE WITH LOVE",
        stripWidth / 2,
        footerY + 110
    );

    context.font = "25px Georgia";

    context.fillText(
        "✳     ♡     ✳",
        stripWidth / 2,
        footerY + 150
    );

    // Copy the finished strip to the preview canvas too.

    photoStripPreview.width = photoStrip.width;
    photoStripPreview.height = photoStrip.height;

    photoStripPreview
        .getContext("2d")
        .drawImage(photoStrip, 0, 0);
}


// PRINT ANIMATION

async function printPhotoStrip() {

    isPrinting = true;

    createPhotoStrip();

    printingSection.hidden = false;
    resultSection.hidden = true;

    printingSection.classList.remove("printing");

    printerLight.classList.add("active");

    printingStatus.textContent =
        "Preparing your little strip ♡";

    printingCaption.textContent =
        "Just a little more...";

    void printingSection.offsetWidth;

    printingSection.classList.add("printing");

    printingStatus.textContent =
        "Printing your four little memories...";

    printingCaption.textContent =
        "Developing your little memories...";

    await wait(4200);

    printerLight.classList.remove("active");

    printingStatus.textContent =
        "Your photo strip is ready!";

    printingCaption.textContent =
        "Freshly printed with love ♡";

    await wait(700);

    printingSection.hidden = true;
    resultSection.hidden = false;

    resultSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    isPrinting = false;

    takePhotosButton.disabled = false;
}


// DOWNLOAD

function downloadPhoto() {

    if (!capturedPhotos.length) return;

    photoStripPreview.toBlob(blob => {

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


// RETAKE

function retakePhotos() {

    if (isCapturing || isPrinting) return;

    capturedPhotos = [];

    progressFill.style.width = "0%";
    progressText.textContent = "0 of 4 photos taken";

    captureButtonText.textContent = "Take Photo 1 of 4";

    cameraStatus.textContent =
        "Ready for another set? ♡";

    resultSection.hidden = true;
    printingSection.hidden = true;

    printingSection.classList.remove("printing");

    takePhotosButton.disabled = !cameraStream;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// BUTTON EVENTS

startCameraButton.addEventListener("click", startCamera);

switchCameraButton.addEventListener("click", switchCamera);

zoom05Button.addEventListener("click", () => selectZoom("0.5"));

zoom1Button.addEventListener("click", () => selectZoom("1"));

takePhotosButton.addEventListener("click", takePhoto);

downloadButton.addEventListener("click", downloadPhoto);

retakeButton.addEventListener("click", retakePhotos);


// STOP CAMERA WHEN LEAVING

window.addEventListener("pagehide", () => {

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => track.stop());
    }

});
