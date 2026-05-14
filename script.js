/* =========================
ELEMENT
========================= */

const uploadImage = document.getElementById("uploadImage");

const traceImage = document.getElementById("traceImage");

const camera = document.getElementById("camera");

const startCameraBtn = document.getElementById("startCamera");

const switchCameraBtn = document.getElementById("switchCamera");

const opacitySlider = document.getElementById("opacitySlider");

const zoomInBtn = document.getElementById("zoomIn");

const zoomOutBtn = document.getElementById("zoomOut");

const lockBtn = document.getElementById("lockBtn");

const fullscreenBtn = document.getElementById("fullscreenBtn");

const screenshotBtn = document.getElementById("screenshotBtn");

const captureCanvas = document.getElementById("captureCanvas");

const gridBtn = document.getElementById("gridBtn");

const gridOverlay = document.getElementById("gridOverlay");

/* =========================
VARIABLE
========================= */

let currentStream = null;

let currentFacingMode = "environment";

let scale = 1;

let posX = 0;
let posY = 0;

let isDragging = false;

let isLocked = false;

let startX = 0;
let startY = 0;

/* =========================
UPLOAD IMAGE
========================= */

uploadImage.addEventListener("change", (e)=>{

  const file = e.target.files[0];

  if(!file) return;

  const reader = new FileReader();

  reader.onload = function(event){

    traceImage.src = event.target.result;

  };

  reader.readAsDataURL(file);

});

/* =========================
START CAMERA
========================= */

async function startCamera(){

  try{

    if(currentStream){

      currentStream.getTracks().forEach(track=>{
        track.stop();
      });

    }

    const stream = await navigator.mediaDevices.getUserMedia({

      video:{
        facingMode:currentFacingMode
      },

      audio:false

    });

    currentStream = stream;

    camera.srcObject = stream;

  }catch(error){

    alert("Kamera gagal diakses");

    console.error(error);

  }

}

/* =========================
START CAMERA BUTTON
========================= */

startCameraBtn.addEventListener("click", ()=>{

  startCamera();

});

/* =========================
SWITCH CAMERA
========================= */

switchCameraBtn.addEventListener("click", ()=>{

  if(currentFacingMode === "environment"){

    currentFacingMode = "user";

  }else{

    currentFacingMode = "environment";

  }

  startCamera();

});

/* =========================
OPACITY
========================= */

opacitySlider.addEventListener("input", ()=>{

  traceImage.style.opacity = opacitySlider.value;

});

/* =========================
UPDATE TRANSFORM
========================= */

function updateTransform(){

  traceImage.style.transform = `
    translate(-50%, -50%)
    translate(${posX}px, ${posY}px)
    scale(${scale})
  `;

}

/* =========================
ZOOM IN
========================= */

zoomInBtn.addEventListener("click", ()=>{

  scale += 0.1;

  updateTransform();

});

/* =========================
ZOOM OUT
========================= */

zoomOutBtn.addEventListener("click", ()=>{

  scale -= 0.1;

  if(scale < 0.2){
    scale = 0.2;
  }

  updateTransform();

});

/* =========================
MOUSE DOWN
========================= */

traceImage.addEventListener("mousedown", (e)=>{

  if(isLocked) return;

  isDragging = true;

  startX = e.clientX - posX;

  startY = e.clientY - posY;

});

/* =========================
MOUSE MOVE
========================= */

window.addEventListener("mousemove", (e)=>{

  if(!isDragging) return;

  posX = e.clientX - startX;

  posY = e.clientY - startY;

  updateTransform();

});

/* =========================
MOUSE UP
========================= */

window.addEventListener("mouseup", ()=>{

  isDragging = false;

});

/* =========================
TOUCH START
========================= */

traceImage.addEventListener("touchstart", (e)=>{

  if(isLocked) return;

  isDragging = true;

  startX = e.touches[0].clientX - posX;

  startY = e.touches[0].clientY - posY;

});

/* =========================
TOUCH MOVE
========================= */

traceImage.addEventListener("touchmove", (e)=>{

  if(!isDragging) return;

  posX = e.touches[0].clientX - startX;

  posY = e.touches[0].clientY - startY;

  updateTransform();

});

/* =========================
TOUCH END
========================= */

traceImage.addEventListener("touchend", ()=>{

  isDragging = false;

});

/* =========================
PINCH ZOOM
========================= */

let initialDistance = null;

traceImage.addEventListener("touchmove", (e)=>{

  if(e.touches.length === 2){

    const dx =
      e.touches[0].clientX -
      e.touches[1].clientX;

    const dy =
      e.touches[0].clientY -
      e.touches[1].clientY;

    const distance = Math.sqrt(dx*dx + dy*dy);

    if(initialDistance == null){

      initialDistance = distance;

    }

    scale += (distance - initialDistance) * 0.005;

    if(scale < 0.2){

      scale = 0.2;

    }

    updateTransform();

    initialDistance = distance;

  }

});

/* =========================
LOCK
========================= */

lockBtn.addEventListener("click", ()=>{

  isLocked = !isLocked;

  if(isLocked){

    lockBtn.innerText = "Unlock";

  }else{

    lockBtn.innerText = "Lock";

  }

});

/* =========================
FULLSCREEN
========================= */

fullscreenBtn.addEventListener("click", ()=>{

  if(!document.fullscreenElement){

    document.documentElement.requestFullscreen();

  }else{

    document.exitFullscreen();

  }

});

/* =========================
GRID
========================= */

let gridVisible = false;

gridBtn.addEventListener("click", ()=>{

  gridVisible = !gridVisible;

  gridOverlay.style.display =
    gridVisible ? "block" : "none";

});

/* =========================
SCREENSHOT
========================= */

screenshotBtn.addEventListener("click", ()=>{

  const ctx = captureCanvas.getContext("2d");

  captureCanvas.width = window.innerWidth;

  captureCanvas.height = window.innerHeight;

  /* Camera */
  ctx.drawImage(

    camera,

    0,
    0,

    captureCanvas.width,
    captureCanvas.height

  );

  /* Opacity */
  ctx.globalAlpha = opacitySlider.value;

  /* Ukuran gambar */
  const imgWidth = traceImage.width * scale;

  const imgHeight = traceImage.height * scale;

  /* Draw image */
  ctx.drawImage(

    traceImage,

    captureCanvas.width / 2 - imgWidth / 2 + posX,

    captureCanvas.height / 2 - imgHeight / 2 + posY,

    imgWidth,

    imgHeight

  );

  /* Download */
  const link = document.createElement("a");

  link.download = "trace-overlay.png";

  link.href = captureCanvas.toDataURL();

  link.click();

});