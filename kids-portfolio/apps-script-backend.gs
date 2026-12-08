// Google Apps Script Backend for Kids Portfolio Uploads
// Deploy as Web App: Execute as Me, Anyone with the link can access

const FOLDER_IDS = {
  "Ariel": "1PRsFEkuvQ_lgG4hnwrv21k98ILhCzbwS",
  "Florence": "1Lh4CebFiWhQq97yoH5XYeC24gNfpV6Si"
};

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const child = data.child;
    const files = data.files || [];

    if (!FOLDER_IDS[child]) {
      throw new Error("Invalid child: " + child);
    }

    const folder = DriveApp.getFolderById(FOLDER_IDS[child]);
    let count = 0;

    files.forEach(file => {
      if (file.base64 && file.name) {
        const blob = Utilities.newBlob(
          Utilities.base64Decode(file.base64),
          file.mimeType || "image/jpeg",
          file.name
        );
        folder.createFile(blob);
        count++;
      }
    });

    return ContentService
      .createTextOutput(JSON.stringify({ success: true, count: count }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: "Kids Portfolio Upload Backend is running" }))
    .setMimeType(ContentService.MimeType.JSON);
}
