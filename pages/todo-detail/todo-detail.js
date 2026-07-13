const store = require("../../utils/store");
const format = require("../../utils/format");

const TODO_META = {
  appointments: { title: "预约确认", approveText: "确认预约", rejectText: "拒绝预约" },
  sessions: { title: "确认扣课", approveText: "确认扣课", rejectText: "作废记录" },
  makeups: { title: "补签审批", approveText: "通过补签", rejectText: "驳回补签" },
  joins: { title: "加入申请", approveText: "通过加入", rejectText: "拒绝加入" },
  packages: { title: "入账确认", approveText: "确认入账", rejectText: "驳回入账" }
};

function getTeacherStudents() {
  return store.getTeacherStudents().filter((item) => item.status !== "disabled");
}

function studentNameById(students, state, studentId) {
  const found = students.find((student) => student.id === studentId);
  return found ? found.name : state.student.name;
}

function row(label, value) {
  return { label, value: value || "-" };
}

function buildDetail(type, id) {
  const state = store.getState();
  const students = getTeacherStudents();
  const nameOf = (studentId) => studentNameById(students, state, studentId);
  if (type === "appointments") {
    const item = (state.appointments || []).find((entry) => entry.id === id);
    if (!item) return null;
    return {
      title: `${nameOf(item.studentId)} · ${item.topic}`,
      status: "待确认",
      rows: [
        row("学生", nameOf(item.studentId)),
        row("预约时间", `${format.formatDateTime(item.startTime)} - ${format.formatDateTime(item.endTime)}`),
        row("备注", item.note),
        row("状态", item.status)
      ]
    };
  }
  if (type === "sessions") {
    const item = (state.sessions || []).find((entry) => entry.id === id);
    if (!item) return null;
    return {
      title: `${nameOf(item.studentId)} · 待确认扣课`,
      status: "待确认",
      rows: [
        row("学生", nameOf(item.studentId)),
        row("开始时间", format.formatDateTime(item.startTime)),
        row("结束时间", format.formatDateTime(item.endTime)),
        row("上课时长", format.formatDuration(item.durationMinutes)),
        row("预计扣课", `${format.formatLessonHours(item.deductedMinutes)} 课时`),
        row("备注", item.note)
      ]
    };
  }
  if (type === "makeups") {
    const item = (state.makeupRequests || []).find((entry) => entry.id === id);
    if (!item) return null;
    return {
      title: `${nameOf(item.studentId)} · 补签申请`,
      status: "待审批",
      rows: [
        row("学生", nameOf(item.studentId)),
        row("补签时间", `${format.formatDateTime(item.startTime)} - ${format.formatDateTime(item.endTime)}`),
        row("时长", format.formatDuration(item.durationMinutes)),
        row("原因", item.reason)
      ]
    };
  }
  if (type === "joins") {
    const item = (state.joinRequests || []).find((entry) => entry.id === id);
    if (!item) return null;
    return {
      title: `${item.studentName} · 加入申请`,
      status: "待确认",
      rows: [
        row("学生", item.studentName),
        row("邀请码", item.inviteCode),
        row("申请时间", format.formatDateTime(item.createdAt)),
        row("备注", item.note)
      ]
    };
  }
  if (type === "packages") {
    const item = (state.packageRequests || []).find((entry) => entry.id === id);
    if (!item) return null;
    return {
      title: `${nameOf(item.studentId)} · 入账确认`,
      status: "待确认",
      rows: [
        row("学生", nameOf(item.studentId)),
        row("申请时间", format.formatDateTime(item.createdAt)),
        row("课时", `${format.formatLessonHours(item.minutes || store.PACKAGE_MINUTES)} 课时`),
        row("付款说明", item.note)
      ]
    };
  }
  return null;
}

Page({
  data: {
    type: "appointments",
    id: "",
    pageTitle: "待办详情",
    approveText: "确认",
    rejectText: "驳回",
    detail: null
  },

  onLoad(options) {
    const type = TODO_META[options.type] ? options.type : "appointments";
    this.setData({ type, id: options.id || "" });
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const meta = TODO_META[this.data.type] || TODO_META.appointments;
    this.setData({
      pageTitle: meta.title,
      approveText: meta.approveText,
      rejectText: meta.rejectText,
      detail: buildDetail(this.data.type, this.data.id)
    });
  },

  confirmAppointment() {
    store.updateAppointmentStatus(this.data.id, "confirmed");
    this.afterHandled("已确认预约");
  },

  rejectAppointment() {
    store.updateAppointmentStatus(this.data.id, "rejected");
    this.afterHandled("已拒绝预约");
  },

  confirmSession() {
    store.confirmSession(this.data.id);
    this.afterHandled("已确认扣课");
  },

  rejectSession() {
    store.rejectSession(this.data.id);
    this.afterHandled("已作废记录");
  },

  approveMakeup() {
    store.approveMakeupRequest(this.data.id);
    this.afterHandled("已通过补签");
  },

  rejectMakeup() {
    store.rejectMakeupRequest(this.data.id);
    this.afterHandled("已驳回补签");
  },

  approveJoin() {
    store.approveJoinRequest(this.data.id);
    this.afterHandled("已通过加入");
  },

  rejectJoin() {
    store.rejectJoinRequest(this.data.id);
    this.afterHandled("已拒绝加入");
  },

  approvePackage() {
    store.approvePackageRequest(this.data.id);
    this.afterHandled("已确认入账");
  },

  rejectPackage() {
    store.rejectPackageRequest(this.data.id);
    this.afterHandled("已驳回入账");
  },

  approve() {
    const handlers = {
      appointments: "confirmAppointment",
      sessions: "confirmSession",
      makeups: "approveMakeup",
      joins: "approveJoin",
      packages: "approvePackage"
    };
    this[handlers[this.data.type]]();
  },

  reject() {
    const handlers = {
      appointments: "rejectAppointment",
      sessions: "rejectSession",
      makeups: "rejectMakeup",
      joins: "rejectJoin",
      packages: "rejectPackage"
    };
    this[handlers[this.data.type]]();
  },

  afterHandled(title) {
    wx.showToast({ title, icon: "success" });
    setTimeout(() => {
      wx.navigateBack();
    }, 500);
  }
});
