// ====================================================================
// chk.gs / テスト用ユーティリティ
// ====================================================================

function testPushDirect() {
  const token = Config.LINE_ACCESS_TOKEN;
  const userId = "ここにテスト用userId"; // 必要なら差し替え

  const url = "https://api.line.me/v2/bot/message/push";

  const payload = {
    to: userId,
    messages: [{ type: "text", text: "pushテスト" }]
  };

  const res = UrlFetchApp.fetch(url, {
    method: "post",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  Logger.log(res.getResponseCode());
  Logger.log(res.getContentText());
}

function getUserIdOnce() {
  Logger.log(PropertiesService.getScriptProperties().getProperty("LAST_EVENT_DEBUG"));
}

// ---- 権限付与用テスト ----

function testDriveAuth() {
  const folder = DriveApp.getFolderById(Config.DRIVE_FOLDER_ID_CALENDAR);
  Logger.log("Drive folder (calendar): " + folder.getName());
}

function testCalendarAuth() {
  const cal = CalendarApp.getCalendarById(Config.CALENDAR_ID);
  Logger.log("Calendar name: " + cal.getName());
}

function testSheetAuth() {
  const ss = SpreadsheetApp.openById(Config.KAKEIBO_SHEET_ID);
  Logger.log("Spreadsheet name: " + ss.getName());
}

function checkNotifyFlag() {
  Logger.log(PropertiesService.getScriptProperties().getProperty("NOTIFY_ENABLED"));
}

function testCalendarAuth2() {
  CalendarApp.getCalendarById(Config.CALENDAR_ID).getName();
}

function testSheetAuth2() {
  SpreadsheetApp.openById(Config.KAKEIBO_SHEET_ID).getName();
}







