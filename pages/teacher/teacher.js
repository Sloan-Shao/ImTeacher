const store = require("../../utils/store");

Page({
  data: {
    teacher: {},
    classroom: {},
    studentCount: 0,
    pendingAppointmentCount: 0,
    pendingSessionCount: 0,
    pendingJoinCount: 0,
    pendingProfileCount: 0,
    pendingPackageCount: 0,
    pendingMakeupCount: 0
  },

  onShow() {
    const state = store.getState();
    const students = store.getTeacherStudents().filter((item) => item.status !== "disabled");
    const pendingJoinCount = (state.joinRequests || []).filter((item) => item.status === "pending").length;
    const pendingPackageCount = (state.packageRequests || []).filter((item) => item.status === "pending").length;
    this.setData({
      teacher: state.teacher,
      classroom: state.classroom,
      studentCount: students.length,
      pendingAppointmentCount: (state.appointments || []).filter((item) => item.status === "pending").length,
      pendingSessionCount: (state.sessions || []).filter((item) => item.status === "pending_confirm").length,
      pendingJoinCount,
      pendingProfileCount: pendingJoinCount + pendingPackageCount,
      pendingPackageCount,
      pendingMakeupCount: (state.makeupRequests || []).filter((item) => item.status === "pending").length
    });
  },

  goStudents() {
    wx.switchTab({ url: "/pages/students/students" });
  },

  goAppointments() {
    wx.navigateTo({ url: "/pages/appointments/appointments" });
  },

  goHistory() {
    wx.switchTab({ url: "/pages/history/history" });
  },

  goProfile() {
    wx.switchTab({ url: "/pages/students/students" });
  },

  goMakeup() {
    wx.navigateTo({ url: "/pages/makeup/makeup" });
  }
});
