// ====================================================================
// DebugService.gs（通知ON/OFF対応版）
// ====================================================================

const DebugService = {

  // ステップの状態
  step(userId, step, message) {
    const text = `STEP${step}: ${message}`;
    Logger.log(text);

    if (Config.NOTIFY_ENABLED) {
      LineService.pushText(userId, text);
    }
  },

  // エラー通知
  error(userId, step, error) {
    const text =
      `🚨 Error at STEP${step}:\n` +
      `${error.toString().substring(0, 500)}`;

    Logger.log(text);

    if (Config.NOTIFY_ENABLED) {
      LineService.pushText(userId, text);
    }
  }
};
