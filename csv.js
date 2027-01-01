// update CSV_FORMAT.md if these change
const CSV_COLUMNS = ["stroke", "event", "time_ms", "x", "y", "color", "canvas_w", "canvas_h"];

const csvRows = [];
let strokeNumber = 0;
let startTime = 0;

const saveButton = document.getElementById("save-csv");

function recordPoint(event, p, time, canvas) {
  if (csvRows.length === 0) startTime = time;
  if (event === "down") strokeNumber++;

  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const x = Math.min(Math.max(p.x, 0), w);
  const y = Math.min(Math.max(p.y, 0), h);

  csvRows.push([
    strokeNumber, event, Math.round(time - startTime),
    x.toFixed(1), y.toFixed(1), markerColor, w, h,
  ]);
  saveButton.disabled = false;
}

function drawingToCSV() {
  return [CSV_COLUMNS, ...csvRows].map((row) => row.join(",")).join("\n") + "\n";
}

saveButton.addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([drawingToCSV()], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `drawing-${Date.now()}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
