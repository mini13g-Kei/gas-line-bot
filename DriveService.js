// ====================================================================
// DriveService.gs（最新版）
// ====================================================================

const DriveService = {

  // ★ カレンダー画像保存（既存）
  saveIncomingImageCalendar(blob) {
    const folder = DriveApp.getFolderById(Config.DRIVE_FOLDER_ID_CALENDAR);
    const fileName = "calendar_" + Date.now() + ".jpg";
    blob.setName(fileName);
    return folder.createFile(blob).getUrl();
  },

  // ★ 家計簿レシート画像保存（新規追加）
  saveIncomingReceipt(blob) {
    const folder = DriveApp.getFolderById(Config.DRIVE_FOLDER_ID_RECEIPTS);
    const fileName = "receipt_" + Date.now() + ".jpg";
    blob.setName(fileName);
    return folder.createFile(blob).getUrl();
  }
};
