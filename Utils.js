// ====================================================================
// Utils.gs
// ====================================================================

const Utils = {

  log(obj) {
    Logger.log(JSON.stringify(obj, null, 2));
  },

  // -----------------------------
  // LINEへエラーメッセージを通知（通知ONのときのみ）
  // -----------------------------
  notifyError(userId, location, error) {
    const msg =
      "🚨 システムエラー発生 🚨\n" +
      "【場所】" + location + "\n" +
      "【内容】" + error.toString().substring(0, 500);

    Logger.log(msg);

    if (Config.NOTIFY_ENABLED) {
      LineService.pushText(userId, msg);
    }
  }
};
