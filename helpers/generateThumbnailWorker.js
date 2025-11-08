const { parentPort, workerData } = require("worker_threads");
const PDFNet = require("@pdftron/pdfnet-node");
const fs = require("fs").promises;

PDFNet.initialize(
  "demo:ssstudiosdevelopers@gmail.com:7f8030bf0200000000536bb397e29c3178af4d0e2d380e5e4ef2022579"
);

async function generateThumbnail(fileBuffer) {
  const doc = await PDFNet.PDFDoc.createFromBuffer(fileBuffer);
  await doc.initSecurityHandler();
  const pdfdraw = await PDFNet.PDFDraw.create(92);
  const currPage = await doc.getPage(1);
  await pdfdraw.export(currPage, "buffer.png", "PNG");
  const thumbnailBuffer = await fs.readFile("buffer.png");
  return thumbnailBuffer;
}

generateThumbnail(workerData.fileBuffer)
  .then((thumbnailBuffer) => parentPort.postMessage(thumbnailBuffer))
  .catch((error) => parentPort.postMessage({ error: error.message }));
