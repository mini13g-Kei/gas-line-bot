// ====================================================================
// OcrService.gs
// ====================================================================

const OcrService = {
  runOcr(blob) {
    const url = `https://vision.googleapis.com/v1/images:annotate?key=${Config.VISION_API_KEY}`;
    const base64 = Utilities.base64Encode(blob.getBytes());

    const payload = {
      requests: [{
        image: { content: base64 },
        features: [{ type: "TEXT_DETECTION" }],
      }],
    };

    const res = UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(payload),
      muteHttpExceptions: true,
    });

    const json = JSON.parse(res.getContentText());
    return json.responses?.[0]?.fullTextAnnotation?.text || "";
  }
};
