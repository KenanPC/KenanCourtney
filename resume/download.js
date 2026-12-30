const editor = document.querySelector("iframe");
const picker = document.querySelector('input[type="file"]');

function downloadPdf(blob, name) {
  const url = URL.createObjectURL(new Blob([blob], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

// Only accept exports from this page's embedded editor.
window.addEventListener("message", (event) => {
  if (event.source !== editor.contentWindow || event.origin !== new URL(editor.src).origin) return;
  const { type, blob, fileName } = event.data ?? {};
  const reply = event.ports[0];
  if (type !== "resume:pdf" || !reply) return;
  if (!(blob instanceof Blob) || blob.type !== "application/pdf" ||
      typeof fileName !== "string" || !/^[a-zA-Z0-9_-]+\.pdf$/.test(fileName)) {
    reply.postMessage(false);
    return;
  }
  downloadPdf(blob, fileName);
  reply.postMessage(true);
});

// Previously exported PDFs stay on the device.
document.querySelector("button").addEventListener("click", () => picker.click());
picker.addEventListener("change", async () => {
  const [file] = picker.files;
  picker.value = "";
  if (!file) return;
  if (!/\.pdf$/i.test(file.name) || await file.slice(0, 5).text() !== "%PDF-") {
    alert("Choose a PDF file.");
    return;
  }
  downloadPdf(file, file.name);
});
