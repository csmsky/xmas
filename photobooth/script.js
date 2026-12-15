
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
const layoutSection = document.getElementById("layoutSection");
const layoutButtons = document.querySelectorAll(".layout-option");

const photoStrip = document.getElementById("photoStrip");
const photoStripPreview = document.getElementById("photoStripPreview");

const downloadButton = document.getElementById("downloadPhoto");
const retakeButton = document.getElementById("retakePhotos");

let cameraStream = null;
let facingMode = "environment";
let selectedZoom = "0.5";
let selectedLayout = "classic";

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

        return cameras.find(device => {

            const label = device.label.toLowerCase();

            return (
                label.includes("ultra wide") ||
                label.includes("ultrawide") ||
                label.includes("0.5") ||
                label.includes("0,5")
            );

        }) || null;

    } catch (error) {

        console.warn(error);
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
                "All four photos are ready! Choose your favorite design ♡";

            await wait(400);

            layoutSection.hidden = false;

            layoutSection.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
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


// CLASSIC VINTAGE DESIGN

function createClassicPhotoStrip() {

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

        context.fillStyle = Math.random() > 0.5
            ? "rgba(135, 105, 80, 0.045)"
            : "rgba(255, 255, 255, 0.20)";

        context.fillRect(x, y, 2, 2);
    }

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
        "THE STUDIO",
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

    const footerY = stripHeight - 180;

    context.strokeStyle = "#d6c2a9";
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
}


// DOUBLE-STYLE STRIP CANVAS
// Each design is ONE strip with FOUR photos.

function createDoubleStrip() {

    const isTheater = selectedLayout === "theater";
    const context = photoStrip.getContext("2d");

    const canvasWidth = 760;
    const canvasHeight = isTheater ? 2490 : 1000;

    const stripX = 20;
    const stripY = 20;
    const stripWidth = 720;
    const stripHeight = canvasHeight - 40;

    photoStrip.width = canvasWidth;
    photoStrip.height = canvasHeight;

    context.fillStyle = isTheater ? "#570b14" : "#f5eadd";
    context.fillRect(0, 0, canvasWidth, canvasHeight);

    context.fillStyle = isTheater ? "#fff8eb" : "#fff7ed";

    context.fillRect(
        stripX,
        stripY,
        stripWidth,
        stripHeight
    );

    if (isTheater) {

        drawTheaterStrip(
            context,
            stripX,
            stripY,
            stripWidth,
            stripHeight,
            40,
            290,
            640,
            480,
            14
        );

    } else {

        drawExclusiveStrip(
            context,
            stripX,
            stripY,
            stripWidth,
            stripHeight,
            40,
            0,
            310,
            232,
            20
        );
    }
}


// THEATER SHOW DESIGN

function drawTheaterStrip(
    context,
    x,
    y,
    width,
    height,
    photoLeft,
    photoTop,
    photoWidth,
    photoHeight,
    photoGap
) {

    const darkText = "#4b1019";
    const gold = "#c9a987";

    context.fillStyle = "#570b14";

    for (const side of [x, x + width]) {

        for (let sy = y + 20; sy < y + height - 20; sy += 38) {

            context.beginPath();
            context.arc(side, sy, 15, 0, Math.PI * 2);
            context.fill();
        }
    }

    context.strokeStyle = darkText;
    context.lineWidth = 5;

    context.strokeRect(
        x + 17,
        y + 10,
        width - 34,
        height - 20
    );

    context.strokeStyle = gold;
    context.lineWidth = 2;

    context.strokeRect(
        x + 27,
        y + 20,
        width - 54,
        height - 40
    );

    context.textAlign = "center";
    context.fillStyle = darkText;
    context.font = "bold 30px Georgia";

    context.fillText(
        "★ ★ ★",
        x + width / 2,
        y + 58
    );

    context.font = "italic bold 49px Georgia";

    context.fillText(
        "ACT ONE STUDIO",
        x + width / 2,
        y + 120
    );

    context.strokeStyle = gold;

    context.beginPath();
    context.moveTo(x + 35, y + 145);
    context.lineTo(x + width - 35, y + 145);
    context.stroke();

    const infoY = y + 150;
    const infoHeight = 110;
    const infoX = x + 32;
    const infoWidth = width - 64;
    const colWidth = infoWidth / 3;

    context.strokeStyle = "#8c6870";
    context.lineWidth = 1.5;

    context.strokeRect(infoX, infoY, infoWidth, infoHeight);

    for (let i = 1; i < 3; i++) {

        context.beginPath();
        context.moveTo(infoX + colWidth * i, infoY);
        context.lineTo(infoX + colWidth * i, infoY + infoHeight);
        context.stroke();
    }

    context.beginPath();
    context.moveTo(infoX, infoY + 43);
    context.lineTo(infoX + infoWidth, infoY + 43);
    context.stroke();

    const headers = ["ROW", "SHOW", "DATE"];
    const values = ["B2", "04", "OUR DAY"];

    headers.forEach((label, i) => {

        context.textAlign = "center";
        context.fillStyle = darkText;
        context.font = "19px Georgia";

        context.fillText(
            label,
            infoX + colWidth * i + colWidth / 2,
            infoY + 30
        );

        context.font = i === 2 ? "18px Georgia" : "bold 35px Georgia";

        context.fillText(
            values[i],
            infoX + colWidth * i + colWidth / 2,
            infoY + 85
        );
    });

    capturedPhotos.forEach((photo, index) => {

        const px = x + photoLeft;
        const py = y + photoTop + index * (photoHeight + photoGap);

        context.fillStyle = "#fffdf8";

        context.fillRect(
            px - 9,
            py - 9,
            photoWidth + 18,
            photoHeight + 18
        );

        context.strokeStyle = "#a98270";
        context.lineWidth = 2;

        context.strokeRect(
            px - 9,
            py - 9,
            photoWidth + 18,
            photoHeight + 18
        );

        context.drawImage(
            photo,
            px,
            py,
            photoWidth,
            photoHeight
        );
    });

    const footerY = y + height - 170;

    context.fillStyle = darkText;
    context.font = "bold 15px Georgia";
    context.textAlign = "center";

    context.fillText(
        "SAVE THE MOMENT  ✦  SAVE THE MOMENT  ✦  SAVE THE MOMENT",
        x + width / 2,
        footerY
    );

    context.strokeStyle = gold;

    context.beginPath();
    context.moveTo(x + 35, footerY + 20);
    context.lineTo(x + width - 35, footerY + 20);
    context.stroke();

    context.font = "italic bold 43px Georgia";

    context.fillText(
        "smileeeeee",
        x + width / 2,
        footerY + 95
    );

    context.font = "18px Georgia";

    context.fillText(
        "♡  A LITTLE PHOTOBOOTH  ♡",
        x + width / 2,
        footerY + 130
    );
}


// EXCLUSIVE DESIGN

function drawExclusiveStrip(
    context,
    x,
    y,
    width,
    height,
    photoLeft,
    photoTop,
    photoWidth,
    photoHeight,
    photoGap
) {

    const ink = "#211c18";
    const paper = "#fff7ed";
    const muted = "#6d5b4d";

    context.fillStyle = paper;
    context.fillRect(x, y, width, height);

    context.textAlign = "center";
    context.fillStyle = ink;

    // OUTER NEWSPAPER BORDER

    context.strokeStyle = ink;
    context.lineWidth = 2;

    context.strokeRect(
        x + 8,
        y + 8,
        width - 16,
        height - 16
    );

    // TOP MASTHEAD LINE

    context.beginPath();
    context.moveTo(x + 25, y + 48);
    context.lineTo(x + width - 25, y + 48);
    context.stroke();

    // SPECIAL EDITION

    context.font = "18px Georgia";

    context.fillText(
        "SPECIAL EDITION",
        x + width / 2,
        y + 42
    );

    // SIDE PUBLICATION DETAILS

    context.textAlign = "left";
    context.font = "italic 11px Georgia";

    context.fillText(
        "PHOTOBOOTH",
        x + 30,
        y + 32
    );

    context.textAlign = "right";

    context.fillText(
        "SINCE 2026",
        x + width - 30,
        y + 32
    );

    // NEWSPAPER NAME

    context.textAlign = "center";
    context.font = "bold 43px Georgia";

    context.fillText(
        "INK & FLASH STUDIO",
        x + width / 2,
        y + 91
    );

    // DOUBLE DIVIDER

    context.lineWidth = 2;

    context.beginPath();
    context.moveTo(x + 25, y + 105);
    context.lineTo(x + width - 25, y + 105);
    context.stroke();

    context.lineWidth = 1;

    context.beginPath();
    context.moveTo(x + 25, y + 111);
    context.lineTo(x + width - 25, y + 111);
    context.stroke();

    // MAIN HEADLINE

    context.font = "bold 43px Georgia";

    context.fillText(
        "THE BEST MOMENTS",
        x + width / 2,
        y + 164
    );

    context.font = "bold 27px Georgia";

    context.fillText(
        "PRINTED IN HISTORY!",
        x + width / 2,
        y + 199
    );

    // HEADLINE DIVIDER

    context.beginPath();
    context.moveTo(x + 25, y + 216);
    context.lineTo(x + width - 25, y + 216);
    context.stroke();

    // FOUR PHOTOS IN A 2 × 2 GRID

    const gridX = x + photoLeft;
    const gridY = y + 235;

    const gapX = 20;
    const gapY = 20;

    const positions = [
        [gridX, gridY],
        [gridX + photoWidth + gapX, gridY],
        [gridX, gridY + photoHeight + gapY],
        [gridX + photoWidth + gapX, gridY + photoHeight + gapY]
    ];

    capturedPhotos.forEach((photo, index) => {

        const [px, py] = positions[index];

        // PHOTO FRAME

        context.fillStyle = "#fffdf9";

        context.fillRect(
            px - 7,
            py - 7,
            photoWidth + 14,
            photoHeight + 14
        );

        context.strokeStyle = ink;
        context.lineWidth = 2;

        context.strokeRect(
            px - 7,
            py - 7,
            photoWidth + 14,
            photoHeight + 14
        );

        // PHOTO

        context.drawImage(
            photo,
            px,
            py,
            photoWidth,
            photoHeight
        );
    });

    // ARTICLE DIVIDER

    const articleY = gridY + (photoHeight * 2) + gapY + 25;

    context.strokeStyle = ink;
    context.lineWidth = 1.5;

    context.beginPath();
    context.moveTo(x + 25, articleY);
    context.lineTo(x + width - 25, articleY);
    context.stroke();

    // ARTICLE HEADLINE

    context.textAlign = "left";
    context.fillStyle = ink;
    context.font = "bold 23px Georgia";

    context.fillText(
        "THE BIG HEADLINE",
        x + 30,
        articleY + 30
    );

    // TWO ARTICLE COLUMNS

    context.font = "13px Georgia";
    context.fillStyle = muted;

    const leftText = [
        "Four little moments,",
        "four photographs, and",
        "memories worth keeping.",
        "",
        "Every smile and every",
        "little pose becomes a",
        "part of our story."
    ];

    const rightText = [
        "Some days may pass,",
        "but the memories stay.",
        "These little moments",
        "are worth remembering",
        "for a long, long time."
    ];

    const leftX = x + 30;
    const rightX = x + 385;

    const textStartY = articleY + 55;
    const lineHeight = 17;

    context.textAlign = "left";

    leftText.forEach((line, index) => {

        context.fillText(
            line,
            leftX,
            textStartY + index * lineHeight
        );
    });

    rightText.forEach((line, index) => {

        context.fillText(
            line,
            rightX,
            textStartY + index * lineHeight
        );
    });

    // VERTICAL ARTICLE DIVIDER

    context.strokeStyle = "#b7a697";
    context.lineWidth = 1;

    context.beginPath();
    context.moveTo(x + 365, articleY + 42);
    context.lineTo(x + 365, articleY + 178);
    context.stroke();

    // BARCODE

    const barcodeX = x + width - 180;
    const barcodeY = articleY + 145;

    const barcodeWidths = [
        2, 4, 2, 1, 3, 2, 5, 1, 2, 4,
        1, 3, 2, 2, 4, 1, 3, 2, 5, 1,
        2, 3, 1, 4, 2, 1, 3, 2, 4
    ];

    let currentX = barcodeX;

    context.fillStyle = ink;

    barcodeWidths.forEach((barWidth, index) => {

        if (index % 2 === 0) {

            context.fillRect(
                currentX,
                barcodeY,
                barWidth,
                35
            );
        }

        currentX += barWidth + 2;
    });

    // BOTTOM NEWSPAPER LINE

    context.strokeStyle = ink;

    context.beginPath();
    context.moveTo(x + 25, y + height - 35);
    context.lineTo(x + width - 25, y + height - 35);
    context.stroke();

    context.textAlign = "center";
    context.font = "italic 15px Georgia";
    context.fillStyle = muted;

    context.fillText(
        "A LITTLE STORY WORTH KEEPING  ♡",
        x + width / 2,
        y + height - 15
    );
}


// SELECT THE CORRECT DESIGN

function createPhotoStrip() {

    if (selectedLayout === "classic") {

        createClassicPhotoStrip();

    } else {

        createDoubleStrip();
    }

    // COPY FINAL STRIP TO PREVIEW CANVAS

    photoStripPreview.width = photoStrip.width;
    photoStripPreview.height = photoStrip.height;

    photoStripPreview
        .getContext("2d")
        .drawImage(photoStrip, 0, 0);
}


// CHOOSE PHOTO STRIP LAYOUT

function updateLayoutButtons() {

    layoutButtons.forEach(button => {

        const isActive =
            button.dataset.layout === selectedLayout;

        button.classList.toggle("active", isActive);

        button.setAttribute(
            "aria-pressed",
            String(isActive)
        );
    });
}


async function chooseLayout(layout) {

    if (capturedPhotos.length !== 4) return;
    if (isCapturing || isPrinting) return;

    selectedLayout = layout;

    updateLayoutButtons();

    layoutSection.hidden = true;

    await printPhotoStrip();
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
    printingSection.classList.remove("printing");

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
    selectedLayout = "classic";

    layoutSection.hidden = true;

    updateLayoutButtons();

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

layoutButtons.forEach(button => {

    button.addEventListener("click", () => {
        chooseLayout(button.dataset.layout);
    });

});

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
