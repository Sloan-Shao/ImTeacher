const store = require("../../utils/store");
const format = require("../../utils/format");

function parseLocalDateTime(value) {
  const normalized = value.trim().replace(/-/g, "/");
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

Page({
  data: {
    role: "student",
    startTime: "",
    endTime: "",
    reason: "",
    pendingRequests: [],
    requests: []
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const role = store.getCurrentRole();
    const state = store.getState();
    const requests = state.makeupRequests.map((item) => ({
      ...item,
      startText: format.formatDateTime(item.startTime),
      endText: format.formatDateTime(item.endTime),
      durationText: format.formatDuration(item.durationMinutes),
      statusText: item.status === "pending" ? "待审批" : item.status === "approved" ? "已通过" : "已驳回"
    }));
    this.setData({
      role,
      requests,
      pendingRequests: requests.filter((item) => item.status === "pending")
    });
  },

  onStartInput(event) {
    this.setData({ startTime: event.detail.value });
  },

  onEndInput(event) {
    this.setData({ endTime: event.detail.value });
  },

  onReasonInput(event) {
    this.setData({ reason: event.detail.value });
  },

  submit() {
    const start = parseLocalDateTime(this.data.startTime);
    const end = parseLocalDateTime(this.data.endTime);
    if (!start || !end || end <= start) {
      wx.showToast({ title: "请填写有效时间", icon: "none" });
      return;
    }
    if (!this.data.reason.trim()) {
      wx.showToast({ title: "请填写补签原因", icon: "none" });
      return;
    }

    store.createMakeupRequest({
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      durationMinutes: format.calcDurationMinutes(start.toISOString(), end.toISOString()),
      reason: this.data.reason.trim()
    });
    this.setData({ startTime: "", endTime: "", reason: "" });
    this.refresh();
    wx.showToast({ title: "已提交", icon: "success" });
  },

  approve(event) {
    store.approveMakeupRequest(event.currentTarget.dataset.id);
    this.refresh();
    wx.showToast({ title: "已通过", icon: "success" });
  },

  reject(event) {
    store.rejectMakeupRequest(event.currentTarget.dataset.id);
    this.refresh();
    wx.showToast({ title: "已驳回", icon: "success" });
  }
});
