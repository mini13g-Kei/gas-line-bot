// ====================================================================
// KakeiboService.gs（最新版）
// ====================================================================

const KakeiboService = {

  appendToSheet(data) {
    const ss = SpreadsheetApp.openById(Config.KAKEIBO_SHEET_ID);
    const sheet = ss.getSheetByName("使用履歴");

    if (!sheet) {
      throw new Error("使用履歴 シートが存在しません");
    }

    const last = sheet.getLastRow();

    sheet.getRange(last + 1, 1, 1, 5).setValues([[
      data.date,           // A: 日付
      data.store,          // B: 店名
      data.totalAmount,    // C: 金額
      data.category,       // D: 費目カテゴリ
      data.imageUrl || ""  // E: レシート画像URL
    ]]);
  }
};
