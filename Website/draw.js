(() => {
  const LINE_WIDTH = 5;

  const canvas = document.getElementById("drawing");
  const ctx = canvas.getContext("2d");

  // resizing a canvas clears it, so copy the drawing and put it back
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (w === canvas.width && h === canvas.height) return;

    const old = document.createElement("canvas");
    old.width = canvas.width;
    old.height = canvas.height;
    old.getContext("2d").drawImage(canvas, 0, 0);

    canvas.width = w;
    canvas.height = h;
    ctx.drawImage(old, 0, 0);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = LINE_WIDTH;
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  let drawing = false;
  let pointerId = null;
  let last = null;

  function point(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function lineTo(p) {
    ctx.strokeStyle = markerColor;
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x + 0.01, p.y); // 0 length lines don't show up
    ctx.stroke();
    last = p;
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (drawing) return;
    drawing = true;
    pointerId = e.pointerId;
    last = point(e);
    canvas.setPointerCapture(e.pointerId);
    lineTo(last);
    recordPoint("down", last, e.timeStamp, canvas);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!drawing || e.pointerId !== pointerId) return;
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of events.length ? events : [e]) {
      lineTo(point(ev));
      recordPoint("move", last, ev.timeStamp, canvas);
    }
  });

  const stop = (e) => {
    if (!drawing || e.pointerId !== pointerId) return;
    drawing = false;
    recordPoint("up", last, e.timeStamp, canvas);
  };
  canvas.addEventListener("pointerup", stop);
  canvas.addEventListener("pointercancel", stop);
})();
