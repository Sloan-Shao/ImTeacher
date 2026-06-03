const store = require("../../utils/store");
const format = require("../../utils/format");

Page({
  data: {
    role: "student",
    activeSession: null,
    statusText: "",
    startText: "",
    liveDurationText: "",
    note: "",
    studentCount: 0,
    pendingAppointmentCount: 0,
    pendingSessionCount: 0,
    pendingMakeupCount: 0
  },

  timer: null,

  onShow() {
    this.refresh();
    this.startTicker();
  },

  onHide() {
    this.stopTicker();
  },

  onUnload() {
    this.stopTicker();
  },

  refresh() {
    const state = store.getState();
    const role = store.getCurrentRole();
    const activeSession = state.activeSession;
    this.setData({
      role,
      activeSession,
      statusText: activeSession ? "请在下课时点击下课，系统会自动计算本次上课时长。" : "学生到课后点击签到开始计时。",
      startText: activeSession ? format.formatDateTime(activeSession.startTime) : "",
      studentCount: store.getTeacherStudents().filter((item) => item.status !== "disabled").length,
      pendingAppointmentCount: (state.appointments || []).filter((item) => item.status === "pending").length,
      pendingSessionCount: (state.sessions || []).filter((item) => item.status === "pending_confirm").length,
      pendingMakeupCount: (state.makeupRequests || []).filter((item) => item.status === "pending").length
    });
    this.updateLiveDuration();
  },

  startTicker() {
    this.stopTicker();
    this.timer = setInterval(() => this.updateLiveDuration(), 30000);
  },

  stopTicker() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  },

  updateLiveDuration() {
    const { activeSession } = this.data;
    if (!activeSession) {
      this.setData({ liveDurationText: "0 分钟" });
      return;
    }
    const minutes = format.calcDurationMinutes(activeSession.startTime, new Date().toISOString());
    this.setData({ liveDurationText: format.formatDuration(minutes) });
  },

  onNoteInput(event) {
    this.setData({ note: event.detail.value });
  },

  start() {
    const state = store.getState();
    const activePackage = store.getActivePackage(state);
    if (!activePackage || activePackage.remainingMinutes <= 0) {
      wx.showToast({ title: "课时不足，请申请入账", icon: "none" });
      return;
    }

    store.startSession();
    this.refresh();
    wx.showToast({ title: "签到成功", icon: "success" });
  },

  finish() {
    const session = store.finishSession(this.data.note);
    if (!session) {
      wx.showToast({ title: "没有进行中的课程", icon: "none" });
      return;
    }

    this.setData({ note: "" });
    this.refresh();
    wx.showModal({
      title: "已下课",
      content: `本次上课 ${format.formatDuration(session.durationMinutes)}，已提交老师确认，确认后再正式扣课。`,
      showCancel: false
    });
  },

  goMakeup() {
    wx.navigateTo({ url: "/pages/makeup/makeup" });
  },

  goAppointments() {
    wx.navigateTo({ url: "/pages/appointments/appointments" });
  },

  goHistory() {
    wx.switchTab({ url: "/pages/history/history" });
  },

  goStudents() {
    wx.navigateTo({ url: "/pages/students/students" });
  }
});
