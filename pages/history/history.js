const store = require("../../utils/store");
const format = require("../../utils/format");

Page({
  data: {
    role: "student",
    sessionCount: 0,
    usedHours: "0",
    sessions: [],
    balanceLogs: []
  },

  onShow() {
    const state = store.getState();
    const usedMinutes = state.sessions.reduce((sum, item) => sum + item.deductedMinutes, 0);
    const sessions = state.sessions.map((item) => ({
      ...item,
      startText: format.formatDateTime(item.startTime),
      endText: format.formatDateTime(item.endTime),
      durationText: format.formatDuration(item.durationMinutes),
      deductedHours: format.formatLessonHours(item.deductedMinutes),
      statusText:
        item.status === "pending_confirm"
          ? "待确认"
          : item.status === "cancelled"
            ? "已作废"
            : item.source === "makeup"
              ? "补签"
              : "已扣课"
    }));
    const balanceLogs = (state.balanceLogs || []).map((item) => ({
      ...item,
      typeText: item.type === "package_credit"
        ? "课时包入账"
        : item.type === "package_cancel"
          ? "课时包撤销"
          : item.type === "makeup_deduct"
            ? "补签扣课"
            : "正常扣课",
      createdText: format.formatDateTime(item.createdAt),
      beforeHours: format.formatLessonHours(item.beforeMinutes || 0),
      afterHours: format.formatLessonHours(item.afterMinutes || 0),
      changeText: `${item.changeMinutes > 0 ? "+" : ""}${format.formatLessonHours(item.changeMinutes)} 课时`,
      isCredit: item.changeMinutes > 0
    }));

    this.setData({
      role: store.getCurrentRole(),
      sessionCount: state.sessions.length,
      usedHours: format.formatLessonHours(usedMinutes),
      sessions,
      balanceLogs
    });
  },

  confirmSession(event) {
    store.confirmSession(event.currentTarget.dataset.id);
    this.onShow();
    wx.showToast({ title: "已确认扣课", icon: "success" });
  },

  rejectSession(event) {
    store.rejectSession(event.currentTarget.dataset.id);
    this.onShow();
    wx.showToast({ title: "已作废", icon: "success" });
  }
});
