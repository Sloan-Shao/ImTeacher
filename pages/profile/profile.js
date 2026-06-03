const store = require("../../utils/store");
const format = require("../../utils/format");

Page({
  data: {
    role: "student",
    roleText: "学生",
    student: {},
    teacher: {},
    remainingHours: "0",
    classroom: {},
    joinCode: "",
    joinNote: "",
    pendingJoinRequests: [],
    joinRequests: [],
    packageNote: "",
    teacherStudents: [],
    selectedPackageStudentIndex: 0,
    selectedPackageStudentId: "",
    selectedPackageStudentName: "",
    selectedPackageStudentHours: "0",
    teacherPackageNote: "",
    pendingPackageRequests: [],
    packageRequests: [],
    teacherAddedPackages: [],
    packageCancelRequests: [],
    pendingPackageCancelRequests: []
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const state = store.getState();
    const activePackage = store.getActivePackage(state);
    const role = store.getCurrentRole();
    const joinRequests = (state.joinRequests || []).map((item) => ({
      ...item,
      createdText: format.formatDateTime(item.createdAt),
      statusText: item.status === "pending" ? "待确认" : item.status === "approved" ? "已加入" : "已拒绝"
    }));
    const teacherStudents = store.getTeacherStudents()
      .filter((item) => item.status !== "disabled")
      .map((item) => ({
        ...item,
        remainingHours: format.formatLessonHours(item.remainingMinutes)
      }));
    const packageRequests = (state.packageRequests || []).map((item) => {
      const requestStudent = teacherStudents.find((student) => student.id === item.studentId) || state.student;
      return {
        ...item,
        studentName: requestStudent ? requestStudent.name : "学生",
        createdText: format.formatDateTime(item.createdAt),
        statusText: item.status === "pending" ? "待确认" : item.status === "approved" ? "已入账" : "已驳回"
      };
    });
    const studentNameById = (studentId) => {
      const found = teacherStudents.find((student) => student.id === studentId);
      return found ? found.name : state.student.name;
    };
    const teacherAddedPackages = (state.packages || [])
      .filter((item) => item.source === "teacher_add" && item.status !== "cancelled")
      .map((item) => ({
        ...item,
        studentName: studentNameById(item.studentId || state.student.id),
        purchasedText: format.formatDateTime(item.purchasedAt),
        minutesText: format.formatLessonHours(item.purchasedMinutes || 0),
        hasPendingCancel: (state.packageCancelRequests || []).some((request) => (
          request.packageId === item.id && request.status === "pending"
        ))
      }));
    const packageCancelRequests = (state.packageCancelRequests || []).map((item) => ({
      ...item,
      studentName: studentNameById(item.studentId),
      createdText: format.formatDateTime(item.createdAt),
      minutesText: format.formatLessonHours(item.minutes || 0),
      statusText: item.status === "pending" ? "待学生确认" : item.status === "approved" ? "已撤销" : "已拒绝"
    }));
    const selectedIndex = Math.min(this.data.selectedPackageStudentIndex || 0, Math.max(teacherStudents.length - 1, 0));
    const selectedStudent = teacherStudents[selectedIndex] || null;
    this.setData({
      role,
      roleText: role === "teacher" ? "老师端" : "学生端",
      student: state.student,
      teacher: state.teacher,
      remainingHours: format.formatLessonHours(activePackage ? activePackage.remainingMinutes : 0),
      classroom: state.classroom,
      joinRequests,
      pendingJoinRequests: joinRequests.filter((item) => item.status === "pending"),
      teacherStudents,
      selectedPackageStudentIndex: selectedIndex,
      selectedPackageStudentId: selectedStudent ? selectedStudent.id : "",
      selectedPackageStudentName: selectedStudent ? selectedStudent.name : "",
      selectedPackageStudentHours: selectedStudent ? selectedStudent.remainingHours : "0",
      packageRequests,
      pendingPackageRequests: packageRequests.filter((item) => item.status === "pending"),
      teacherAddedPackages,
      packageCancelRequests,
      pendingPackageCancelRequests: packageCancelRequests.filter((item) => (
        item.status === "pending" && item.studentId === state.student.id
      ))
    });
  },

  onPackageNoteInput(event) {
    this.setData({ packageNote: event.detail.value });
  },

  onTeacherPackageNoteInput(event) {
    this.setData({ teacherPackageNote: event.detail.value });
  },

  onPackageStudentChange(event) {
    const selectedPackageStudentIndex = Number(event.detail.value);
    const selectedStudent = this.data.teacherStudents[selectedPackageStudentIndex];
    this.setData({
      selectedPackageStudentIndex,
      selectedPackageStudentId: selectedStudent ? selectedStudent.id : "",
      selectedPackageStudentName: selectedStudent ? selectedStudent.name : "",
      selectedPackageStudentHours: selectedStudent ? selectedStudent.remainingHours : "0"
    });
  },

  onJoinCodeInput(event) {
    this.setData({ joinCode: event.detail.value });
  },

  onJoinNoteInput(event) {
    this.setData({ joinNote: event.detail.value });
  },

  requestJoin() {
    const request = store.createJoinRequest(this.data.joinCode, this.data.joinNote.trim());
    if (!request) {
      wx.showToast({ title: "邀请码无效", icon: "none" });
      return;
    }
    this.setData({ joinCode: "", joinNote: "" });
    this.refresh();
    wx.showToast({ title: "已提交加入申请", icon: "success" });
  },

  approveJoin(event) {
    store.approveJoinRequest(event.currentTarget.dataset.id);
    this.refresh();
    wx.showToast({ title: "已通过", icon: "success" });
  },

  rejectJoin(event) {
    store.rejectJoinRequest(event.currentTarget.dataset.id);
    this.refresh();
    wx.showToast({ title: "已拒绝", icon: "success" });
  },

  requestPackage() {
    store.createPackageRequest(this.data.packageNote.trim());
    this.setData({ packageNote: "" });
    this.refresh();
    wx.showToast({ title: "已提交申请", icon: "success" });
  },

  addByTeacher() {
    if (!this.data.selectedPackageStudentId) {
      wx.showToast({ title: "请选择学生", icon: "none" });
      return;
    }
    const note = this.data.teacherPackageNote.trim() || `老师为${this.data.selectedPackageStudentName}添加20课时包`;
    wx.showModal({
      title: "确认添加课时包",
      content: `将为${this.data.selectedPackageStudentName}添加 20 课时包。添加后老师不能直接删除，如需撤销必须由学生确认。`,
      confirmText: "确认添加",
      success: (res) => {
        if (!res.confirm) return;
        store.addPackage("teacher_add", note, this.data.selectedPackageStudentId);
        this.setData({ teacherPackageNote: "" });
        this.refresh();
        wx.showToast({ title: "已为学生入账", icon: "success" });
      }
    });
  },

  requestCancelPackage(event) {
    const packageId = event.currentTarget.dataset.id;
    wx.showModal({
      title: "申请撤销课时包",
      content: "老师不能直接删除已添加课时包。提交撤销申请后，需要学生同意才会扣回课时。",
      confirmText: "提交申请",
      success: (res) => {
        if (!res.confirm) return;
        const request = store.createPackageCancelRequest(packageId, "老师申请撤销误添加的20课时包");
        this.refresh();
        wx.showToast({ title: request ? "已提交撤销申请" : "无法提交申请", icon: request ? "success" : "none" });
      }
    });
  },

  approveCancelPackage(event) {
    store.approvePackageCancelRequest(event.currentTarget.dataset.id);
    this.refresh();
    wx.showToast({ title: "已同意撤销", icon: "success" });
  },

  rejectCancelPackage(event) {
    store.rejectPackageCancelRequest(event.currentTarget.dataset.id);
    this.refresh();
    wx.showToast({ title: "已拒绝撤销", icon: "success" });
  },

  approvePackage(event) {
    store.approvePackageRequest(event.currentTarget.dataset.id);
    this.refresh();
    wx.showToast({ title: "已确认入账", icon: "success" });
  },

  rejectPackage(event) {
    store.rejectPackageRequest(event.currentTarget.dataset.id);
    this.refresh();
    wx.showToast({ title: "已驳回", icon: "success" });
  }
});
