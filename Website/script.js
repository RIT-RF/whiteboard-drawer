const MARKER_COLORS = [
  "#1a1a1a", // black
  "#1f4fd8", // blue
  "#d81f26", // red
  "#1c9b3c", // green
  "#f07c12", // orange
  "#7a2fc0", // purple
];

const SEGMENT = 360 / MARKER_COLORS.length;

const dial = document.getElementById("color-dial");
const knob = document.getElementById("color-knob");
const grip = knob.querySelector(".knob-grip");

// don't wrap this or the knob spins all the way back around
let step = 0;

let markerColor = MARKER_COLORS[0];

const dots = MARKER_COLORS.map((color, i) => {
  const dot = document.createElement("div");
  dot.className = "dot";
  dot.style.background = color;
  dot.style.setProperty("--angle", `${i * SEGMENT}deg`);
  dial.prepend(dot);
  return dot;
});
dots[0].classList.add("active");
knob.style.setProperty("--marker-color", markerColor);

function colorIndex() {
  const n = MARKER_COLORS.length;
  return ((step % n) + n) % n;
}

function setStep(newStep) {
  if (newStep === step) return;
  step = newStep;
  const index = colorIndex();
  markerColor = MARKER_COLORS[index];
  grip.style.transform = `rotate(${step * SEGMENT}deg)`;
  knob.style.setProperty("--marker-color", markerColor);
  dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
  playClick();
}

let audio;
let noise;

function playClick() {
  if (!audio) {
    audio = new AudioContext();
    noise = audio.createBuffer(1, audio.sampleRate * 0.05, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const now = audio.currentTime;
  const jitter = 0.9 + Math.random() * 0.2;

  burst(now, 3200 * jitter, 1.2, 0.7, 0.012);
  burst(now + 0.004, 900 * jitter, 2.5, 0.45, 0.03);
}

function burst(start, freq, q, volume, length) {
  const src = audio.createBufferSource();
  src.buffer = noise;

  const filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = q;

  const gain = audio.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);

  src.connect(filter).connect(gain).connect(audio.destination);
  src.start(start);
  src.stop(start + length);
}

let dragging = false;
let moved = false;

function segmentAtPointer(e) {
  const rect = knob.getBoundingClientRect();
  const x = e.clientX - (rect.left + rect.width / 2);
  const y = e.clientY - (rect.top + rect.height / 2);
  const angle = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
  return Math.round(angle / SEGMENT) % MARKER_COLORS.length;
}

knob.addEventListener("pointerdown", (e) => {
  dragging = true;
  moved = false;
  knob.setPointerCapture(e.pointerId);
});

knob.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const n = MARKER_COLORS.length;
  const diff = ((segmentAtPointer(e) - colorIndex() + n + n / 2) % n) - n / 2;
  if (diff !== 0) {
    moved = true;
    setStep(step + diff);
  }
});

knob.addEventListener("pointerup", () => {
  if (!moved) setStep(step + 1);
  dragging = false;
});
