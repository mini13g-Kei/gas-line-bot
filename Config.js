// ====================================================================
// Config.gs
// ====================================================================

const Config = {
  LINE_ACCESS_TOKEN:
    PropertiesService.getScriptProperties().getProperty("LINE_ACCESS_TOKEN"),

  VISION_API_KEY:
    PropertiesService.getScriptProperties().getProperty("VISION_API_KEY"),

  GEMINI_API_KEY:
    PropertiesService.getScriptProperties().getProperty("GEMINI_API_KEY"),

  DRIVE_FOLDER_ID_CALENDAR:
    PropertiesService.getScriptProperties().getProperty("DRIVE_FOLDER_ID_CALENDAR"),

  DRIVE_FOLDER_ID_RECEIPTS:
    PropertiesService.getScriptProperties().getProperty("DRIVE_FOLDER_ID_RECEIPTS"),

  CALENDAR_ID:
    PropertiesService.getScriptProperties().getProperty("CALENDAR_ID"),

  KAKEIBO_SHEET_ID:
    PropertiesService.getScriptProperties().getProperty("KAKEIBO_SHEET_ID"),

  // 🔧 通知ON/OFFフラグ
  //   プロパティに "true" を入れると通知ON、それ以外はOFF
  NOTIFY_ENABLED:
    PropertiesService.getScriptProperties().getProperty("NOTIFY_ENABLED") === "true",
};
