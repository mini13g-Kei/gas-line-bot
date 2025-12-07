// ====================================================================
// CalendarService.gs
// ====================================================================

const CalendarService = {

  // 📌 年補正：今日から最も近い未来の日付に修正
  fixDateToNearestFuture(dateString) {
    const today = new Date();
    const input = new Date(dateString);

    const thisYear = today.getFullYear();
    const nextYear = thisYear + 1;

    // ① まず今年の日付で作る
    const dateThisYear = new Date(`${thisYear}-${input.getMonth()+1}-${input.getDate()}`);

    // ② 今日より未来なら今年
    if (dateThisYear >= new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
      return dateThisYear;
    }

    // ③ 今日より過去なら翌年
    return new Date(`${nextYear}-${input.getMonth()+1}-${input.getDate()}`);
  },


  createEvents(events, imageUrl) {
    const cal = CalendarApp.getCalendarById(Config.CALENDAR_ID);

    events.forEach(ev => {

      // ★ 年補正
      const corrected = this.fixDateToNearestFuture(ev.date);

      // yyyy-mm-dd に再フォーマット
      const yyyy = corrected.getFullYear();
      const mm = ("0" + (corrected.getMonth() + 1)).slice(-2);
      const dd = ("0" + corrected.getDate()).slice(-2);
      const correctedDate = `${yyyy}-${mm}-${dd}`;

      let start;
      let end;

      // 📌 時刻あり → 1時間の通常イベント
      if (ev.time) {
        start = new Date(`${correctedDate}T${ev.time}:00+09:00`);
        end   = new Date(start.getTime() + 60 * 60 * 1000);
      }

      // 📌 時刻なし → 終日
      else {
        start = new Date(correctedDate);
        end   = new Date(correctedDate);
        end.setDate(end.getDate() + 1);
      }

      const desc = (ev.notes || "") + "\n\n画像: " + (imageUrl || "");

      if (ev.time) {
        cal.createEvent(ev.title, start, end, { description: desc });
      } else {
        cal.createAllDayEvent(ev.title, start, { description: desc });
      }
    });
  }
};
