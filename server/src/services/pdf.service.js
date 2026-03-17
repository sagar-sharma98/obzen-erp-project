const PDFDocument = require("pdfkit");

const createPdfBuffer = (title, lines = [], tableRows = [], totals = []) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40 });
    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fontSize(20).text(title, { align: "center" });
    doc.moveDown();

    lines.forEach((line) => {
      doc.fontSize(11).text(line);
    });

    if (tableRows.length) {
      doc.moveDown();
      tableRows.forEach((row) => {
        doc.fontSize(10).text(row);
      });
    }

    if (totals.length) {
      doc.moveDown();
      totals.forEach((line) => {
        doc.fontSize(11).text(line);
      });
    }

    doc.end();
  });
};

module.exports = {
  createPdfBuffer,
};
