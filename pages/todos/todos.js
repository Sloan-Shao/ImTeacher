const store = require("../../utils/store");

Page({
  data: {
    total: 0,
    items: []
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const state = store.getState();
    const pendingAppointmentCount = (state.appointments || []).filter((item) => item.status === "pending").length;
    const pendingSessionCount = (state.sessions || []).filter((item) => item.status === "pending_confirm").length;
    const pendingMakeupCount = (state.makeupRequests || []).filter((item) => item.status === "pending").length;
    const pendingPackageCount = (state.packageRequests || []).filter((item) => item.status === "pending").length;
    const pendingJoinCount = (state.joinRequests || []).filter((item) => item.status === "pending").length;
    const items = [
      {
        key: "appointments",
        title: "预约确认",
        desc: "学生提交的新预约、改约或取消申请",
        count: pendingAppointmentCount,
        action: "goAppointments"
      },
      {
        key: "sessions",
        title: "确认扣课",
        desc: "学生下课后生成的待确认扣课记录",
        count: pendingSessionCount,
        action: "goHistory"
      },
      {
        key: "packages",
        title: "入账确认",
        desc: "学生线下购买课时包后的入账申请",
        count: pendingPackageCount,
        action: "goProfile"
      },
      {
        key: "joins",
        title: "加入申请",
        desc: "学生通过邀请码申请加入课堂",
        count: pendingJoinCount,
        action: "goProfile"
      },
      {
        key: "makeups",
        title: "补签审批",
        desc: "忘记签到或下课后的补签申请",
        count: pendingMakeupCount,
        action: "goMakeup"
      }
    ];

    this.setData({
      total: items.reduce((sum, item) => sum + item.count, 0),
      items
    });
  },

  openTodo(event) {
    const action = event.currentTarget.dataset.action;
    if (this[action]) {
      this[action]();
    }
  },

  goAppointments() {
    wx.navigateTo({ url: "/pages/appointments/appointments" });
  },

  goHistory() {
    wx.switchTab({ url: "/pages/history/history" });
  },

  goProfile() {
    wx.switchTab({ url: "/pages/profile/profile" });
  },

  goMakeup() {
    wx.navigateTo({ url: "/pages/makeup/makeup" });
  }
});
