const fs = require("fs");
const path = require("path");
const { PDFParse } = require("pdf-parse"); // New: Destructure the class
const file = "sample.pdf";
const pdfPath = path.join(__dirname, "tyt.pdf"); // Fixed typo: "smaple" -> "sample"

fs.readFile(pdfPath, async (err, data) => {
  // Note: fs.readFile callback can be async
  if (err) return console.error(err);

  try {
    const parser = new PDFParse({ data }); // Instantiate with buffer data

    // Get text (equivalent to old pdfData.text)
    const textResult = await parser.getText();
    console.log("Text:\n", textResult.text);

    // Get metadata (equivalent to old pdfData.info and pdfData.numpages)
    const infoResult = await parser.getInfo();
    console.log("Pages:", infoResult.numpages);
    console.log("Info:", infoResult.info);

    await parser.destroy(); // Important: Free resources to avoid memory leaks
  } catch (e) {
    console.error(e);
  }
});
