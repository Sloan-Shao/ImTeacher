const store = require("../../utils/store");
const format = require("../../utils/format");

const TODO_META = {
  appointments: { title: "预约确认", empty: "暂无待确认预约" },
  sessions: { title: "确认扣课", empty: "暂无待确认扣课" },
  makeups: { title: "补签审批", empty: "暂无补签申请" },
  joins: { title: "加入申请", empty: "暂无加入申请" },
  packages: { title: "入账确认", empty: "暂无入账申请" }
};

function getTeacherStudents() {
  return store.getTeacherStudents().filter((item) => item.status !== "disabled");
}

function studentNameById(students, state, studentId) {
  const found = students.find((student) => student.id === studentId);
  return found ? found.name : state.student.name;
}

function buildTodoItems(type) {
  const state = store.getState();
  const students = getTeacherStudents();
  const nameOf = (studentId) => studentNameById(students, state, studentId);
  if (type === "appointments") {
    return (state.appointments || []).filter((item) => item.status === "pending").map((item) => ({
      id: item.id,
      title: `${nameOf(item.studentId)} · ${item.topic}`,
      meta: `${format.formatDateTime(item.startTime)} - ${format.formatDateTime(item.endTime)}`,
      desc: item.note || "待老师确认预约"
    }));
  }
  if (type === "sessions") {
    return (state.sessions || []).filter((item) => item.status === "pending_confirm").map((item) => ({
      id: item.id,
      title: `${nameOf(item.studentId)} · 待确认扣课`,
      meta: `${format.formatDateTime(item.startTime)} · ${format.formatDuration(item.durationMinutes)}`,
      desc: `预计扣 ${format.formatLessonHours(item.deductedMinutes)} 课时`
    }));
  }
  if (type === "makeups") {
    return (state.makeupRequests || []).filter((item) => item.status === "pending").map((item) => ({
      id: item.id,
      title: `${nameOf(item.studentId)} · 补签申请`,
      meta: `${format.formatDateTime(item.startTime)} - ${format.formatDateTime(item.endTime)}`,
      desc: item.reason || "待老师审批补签"
    }));
  }
  if (type === "joins") {
    return (state.joinRequests || []).filter((item) => item.status === "pending").map((item) => ({
      id: item.id,
      title: item.studentName,
      meta: format.formatDateTime(item.createdAt),
      desc: item.note || "申请加入课堂"
    }));
  }
  if (type === "packages") {
    return (state.packageRequests || []).filter((item) => item.status === "pending").map((item) => ({
      id: item.id,
      title: `${nameOf(item.studentId)} · ${format.formatLessonHours(item.minutes || store.PACKAGE_MINUTES)} 课时`,
      meta: format.formatDateTime(item.createdAt),
      desc: item.note || "待老师确认入账"
    }));
  }
  return [];
}

Page({
  data: {
    type: "appointments",
    title: "预约确认",
    emptyText: "暂无待处理事项",
    items: []
  },

  onLoad(options) {
    const type = TODO_META[options.type] ? options.type : "appointments";
    this.setData({ type });
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const meta = TODO_META[this.data.type] || TODO_META.appointments;
    this.setData({
      title: meta.title,
      emptyText: meta.empty,
      items: buildTodoItems(this.data.type)
    });
  },

  openTodoDetail(event) {
    const id = event.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/todo-detail/todo-detail?type=${this.data.type}&id=${id}` });
  }
});
