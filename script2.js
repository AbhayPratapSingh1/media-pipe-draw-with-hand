const videoElement = document.getElementById("video");
const canvasElement = document.getElementById("canvas");
const canvasCtx = canvasElement.getContext("2d");

const drawCanvas = document.getElementById("drawingCanvas");
const drawCtx = drawCanvas.getContext("2d");

// Initialize MediaPipe Hands
const hands = new Hands({
  locateFile: (file) => {
    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
  }
});

hands.setOptions({
  maxNumHands: 10,
  modelComplexity: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7
});

const isJoin = (t1, t2) => {
  const distance = Math.sqrt(Math.pow(t1.x - t2.x, 2) + Math.pow(t1.y - t2.y, 2))
  return distance < 0.08;
}

hands.onResults(onResults);

const drawCircle = (x, y, color) => {
  console.log("here", { x, y });
  drawCtx.fillStyle = color
  drawCtx.beginPath();

  drawCtx.arc(Math.floor(x), Math.floor(y), 2, 0, 2 * Math.PI);
  drawCtx.fill();

}
const drawHand = (landmarks) => {
  const tips = [4, 8, 12, 16, 20]
  const colors = ["red", "blue", "green", "orange", "yellow"]
  let i = 0
  for (const tip of tips) {
    const p = landmarks[tip];
    const x = p.x * canvasElement.width
    const y = p.y * canvasElement.height
    drawCircle(x, y, colors[i++])
  }
}

const pen = (landmarks) => {
  const color = "black";
  if (isJoin(landmarks[8], landmarks[4])) {
    const point = { x: landmarks[8].x, y: landmarks[8].y }
    const p1 = landmarks[8]
    const p2 = landmarks[4]
    const x = ((p1.x + p2.x) / 2) * canvasElement.width
    const y = ((p1.y + p2.y) / 2) * canvasElement.height
    drawCircle(x, y, color)
  }
}

const handleLandmarks = (landmarks, i) => {

  // drawHand(landmarks)
  pen(landmarks)
}

function onResults(results) {
  canvasCtx.save();
  canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

  canvasCtx.translate(canvasElement.width, 0);
  canvasCtx.scale(-1, 1);

  drawCtx.setTransform(1, 0, 0, 1, 0, 0);
  drawCtx.translate(drawCanvas.width, 0);
  drawCtx.scale(-1, 1);

  canvasCtx.drawImage(results.image, 0, 0,
    canvasElement.width, canvasElement.height);

  // Flip horizontally
  if (results.multiHandLandmarks) {
    let i = 0
    for (const landmarks of results.multiHandLandmarks) {

      drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS,
        { color: "#00FF00", lineWidth: 2 });


      handleLandmarks(landmarks, i)
      i++;
    }
  }

  canvasCtx.restore();
}

// Start camera
const camera = new Camera(videoElement, {
  onFrame: async () => {
    await hands.send({ image: videoElement });
  },
  width: 640,
  height: 480
});

camera.start();