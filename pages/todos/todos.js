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
    const appointmentCount = (state.appointments || []).filter((item) => item.status === "pending").length;
    const sessionCount = (state.sessions || []).filter((item) => item.status === "pending_confirm").length;
    const makeupCount = (state.makeupRequests || []).filter((item) => item.status === "pending").length;
    const joinCount = (state.joinRequests || []).filter((item) => item.status === "pending").length;
    const packageCount = (state.packageRequests || []).filter((item) => item.status === "pending").length;
    const items = [
      { key: "appointments", title: "预约确认", desc: "学生提交的新预约、改约或取消申请", count: appointmentCount },
      { key: "sessions", title: "确认扣课", desc: "学生下课后生成的待确认扣课记录", count: sessionCount },
      { key: "makeups", title: "补签审批", desc: "忘记签到或下课后的补签申请", count: makeupCount },
      { key: "joins", title: "加入申请", desc: "学生通过邀请码申请加入课堂", count: joinCount },
      { key: "packages", title: "入账确认", desc: "学生线下购买课时包后的入账申请", count: packageCount }
    ];

    this.setData({
      total: items.reduce((sum, item) => sum + item.count, 0),
      items
    });
  },

  openTodoList(event) {
    const type = event.currentTarget.dataset.type;
    wx.navigateTo({ url: `/pages/todo-list/todo-list?type=${type}` });
  },

  goSchedule() {
    wx.navigateTo({ url: "/pages/appointments/appointments" });
  }
});
