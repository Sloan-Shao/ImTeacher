const store = require("../../utils/store");
const format = require("../../utils/format");

Page({
  data: {
    role: "student",
    student: {},
    teacher: {},
    classroom: {},
    studentCount: 0,
    pendingTotal: 0,
    pendingSummaryText: "暂无待处理事项",
    pendingSessionCount: 0,
    pendingMakeupCount: 0,
    pendingPackageCount: 0,
    pendingJoinCount: 0,
    pendingProfileCount: 0,
    lowStudents: [],
    remainingHours: "0",
    remainingText: "0 分钟",
    totalHours: "20",
    usedHours: "0",
    progressPercent: 0,
    lowBalance: false,
    activeSession: null,
    activeStartText: "",
    nextAppointment: null,
    recentSessions: [],
    pendingCount: 0,
    pendingAppointmentCount: 0
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const state = store.getState();
    const role = store.getCurrentRole();
    const studentNameById = new Map((state.students || []).map((item) => [item.id, item.name]));
    const teacherStudents = store.getTeacherStudents()
      .filter((item) => item.status !== "disabled")
      .map((item) => ({
        ...item,
        remainingHours: format.formatLessonHours(item.remainingMinutes)
      }));
    const pendingAppointmentCount = (state.appointments || []).filter((item) => item.status === "pending").length;
    const pendingSessionCount = (state.sessions || []).filter((item) => item.status === "pending_confirm").length;
    const pendingMakeupCount = (state.makeupRequests || []).filter((item) => item.status === "pending").length;
    const pendingPackageCount = (state.packageRequests || []).filter((item) => item.status === "pending").length;
    const pendingJoinCount = (state.joinRequests || []).filter((item) => item.status === "pending").length;
    const pendingParts = [
      pendingAppointmentCount ? `${pendingAppointmentCount} 条预约` : "",
      pendingSessionCount ? `${pendingSessionCount} 条扣课` : "",
      pendingPackageCount ? `${pendingPackageCount} 条入账` : "",
      pendingJoinCount ? `${pendingJoinCount} 条加入` : "",
      pendingMakeupCount ? `${pendingMakeupCount} 条补签` : ""
    ].filter(Boolean);
    const activePackage = store.getActivePackage(state);
    const total = activePackage ? activePackage.purchasedMinutes : 0;
    const remaining = activePackage ? activePackage.remainingMinutes : 0;
    const used = Math.max(0, total - remaining);
    const recentSessions = state.sessions.slice(0, 3).map((item) => ({
      ...item,
      startText: format.formatDateTime(item.startTime),
      durationText: format.formatDuration(item.durationMinutes),
      deductedHours: format.formatLessonHours(item.deductedMinutes),
      sourceText:
        item.status === "pending_confirm"
          ? "待确认"
          : item.status === "cancelled"
            ? "已作废"
            : item.source === "makeup"
              ? "补签"
              : "已扣课"
    }));
    const upcomingAppointments = (state.appointments || [])
      .filter((item) => item.status === "confirmed" && new Date(item.startTime) >= new Date())
      .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
    const nextAppointment = upcomingAppointments[0]
      ? {
          ...upcomingAppointments[0],
          studentName: studentNameById.get(upcomingAppointments[0].studentId) || "学生",
          timeText: `${format.formatDateTime(upcomingAppointments[0].startTime)} - ${format.formatDateTime(upcomingAppointments[0].endTime)}`
        }
      : null;

    this.setData({
      role,
      student: state.student,
      teacher: state.teacher,
      classroom: state.classroom,
      studentCount: teacherStudents.length,
      pendingTotal: pendingAppointmentCount + pendingSessionCount + pendingMakeupCount + pendingPackageCount + pendingJoinCount,
      pendingSummaryText: pendingParts.length ? pendingParts.slice(0, 3).join("、") : "暂无待处理事项",
      pendingSessionCount,
      pendingMakeupCount,
      pendingPackageCount,
      pendingJoinCount,
      pendingProfileCount: pendingPackageCount + pendingJoinCount,
      lowStudents: teacherStudents.filter((item) => item.remainingMinutes > 0 && item.remainingMinutes < 120),
      remainingHours: format.formatLessonHours(remaining),
      remainingText: format.formatDuration(remaining),
      totalHours: format.formatLessonHours(total),
      usedHours: format.formatLessonHours(used),
      progressPercent: total ? Math.round((remaining / total) * 100) : 0,
      lowBalance: remaining > 0 && remaining < 120,
      activeSession: state.activeSession,
      activeStartText: state.activeSession ? format.formatDateTime(state.activeSession.startTime) : "",
      nextAppointment,
      recentSessions,
      pendingCount: pendingMakeupCount,
      pendingAppointmentCount
    });
  },

  goSession() {
    wx.navigateTo({ url: "/pages/session/session" });
  },

  goHistory() {
    wx.switchTab({ url: "/pages/history/history" });
  },

  goMakeup() {
    wx.navigateTo({ url: "/pages/makeup/makeup" });
  },

  goAppointments() {
    wx.navigateTo({ url: "/pages/appointments/appointments" });
  },

  goTeacher() {
    wx.navigateTo({ url: "/pages/teacher/teacher" });
  },

  goTodos() {
    wx.switchTab({ url: "/pages/todos/todos" });
  },

  goStudents() {
    wx.switchTab({ url: "/pages/students/students" });
  },

  goProfile() {
    wx.switchTab({ url: "/pages/students/students" });
  }
});
