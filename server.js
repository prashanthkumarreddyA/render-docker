import express from "express";
import puppeteer from "puppeteer";

const app = express();
const PORT = 3000;

app.get("/api/pdf", async (req, res) => {
  try {
    // Launch puppeteer browser
    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();

    // Define static HTML content
    const htmlContent = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #333; }
            p { font-size: 14px; }
          </style>
        </head>
        <body>
          <h1>Static Data PDF</h1>
          <p>Hello! This PDF is generated using Puppeteer with static HTML content.</p>
          <p>Timestamp: ${new Date().toISOString()}</p>
        </body>
      </html>
    `;

    // Set HTML content in the page
    await page.setContent(htmlContent, { waitUntil: "networkidle0" });

    // Generate PDF buffer
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
    });

    await browser.close();

    // Send the PDF as response
    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=static-data.pdf",
      "Content-Length": pdfBuffer.length,
    });

    res.send(pdfBuffer);
  } catch (error) {
    console.error("Error generating PDF:", error);
    res.status(500).send("Failed to generate PDF");
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
