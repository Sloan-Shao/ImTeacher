const store = require("../../utils/store");
const format = require("../../utils/format");

Page({
  data: {
    classroom: {},
    students: [],
    selectedStudent: null,
    editName: "",
    editNote: "",
    selectedPackageStudentIndex: 0,
    selectedPackageStudentId: "",
    selectedPackageStudentName: "",
    selectedPackageStudentHours: "0",
    teacherPackageNote: "",
    teacherAddedPackages: []
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const state = store.getState();
    const students = store.getTeacherStudents()
      .filter((item) => item.status !== "disabled")
      .map((item) => {
        const pending = [];
        if (item.pendingPackageCount) pending.push(`入账${item.pendingPackageCount}`);
        if (item.pendingMakeupCount) pending.push(`补签${item.pendingMakeupCount}`);
        return {
          ...item,
          remainingHours: format.formatLessonHours(item.remainingMinutes),
          warningClass: item.remainingMinutes < 120 ? "warning" : "",
          pendingText: pending.join(" / ")
        };
      });
    const selectedIndex = Math.min(this.data.selectedPackageStudentIndex || 0, Math.max(students.length - 1, 0));
    const selectedPackageStudent = students[selectedIndex] || null;
    const studentNameById = (studentId) => {
      const found = students.find((student) => student.id === studentId);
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

    this.setData({
      classroom: state.classroom,
      students,
      selectedPackageStudentIndex: selectedIndex,
      selectedPackageStudentId: selectedPackageStudent ? selectedPackageStudent.id : "",
      selectedPackageStudentName: selectedPackageStudent ? selectedPackageStudent.name : "",
      selectedPackageStudentHours: selectedPackageStudent ? selectedPackageStudent.remainingHours : "0",
      teacherAddedPackages
    });
  },

  selectStudent(event) {
    const selectedStudent = this.data.students.find((item) => item.id === event.currentTarget.dataset.id);
    if (!selectedStudent) return;
    this.setData({
      selectedStudent,
      editName: selectedStudent.name,
      editNote: selectedStudent.note || ""
    });
  },

  onNameInput(event) {
    this.setData({ editName: event.detail.value });
  },

  onNoteInput(event) {
    this.setData({ editNote: event.detail.value });
  },

  onTeacherPackageNoteInput(event) {
    this.setData({ teacherPackageNote: event.detail.value });
  },

  onPackageStudentChange(event) {
    const selectedPackageStudentIndex = Number(event.detail.value);
    const selectedStudent = this.data.students[selectedPackageStudentIndex];
    this.setData({
      selectedPackageStudentIndex,
      selectedPackageStudentId: selectedStudent ? selectedStudent.id : "",
      selectedPackageStudentName: selectedStudent ? selectedStudent.name : "",
      selectedPackageStudentHours: selectedStudent ? selectedStudent.remainingHours : "0"
    });
  },

  saveStudent() {
    if (!this.data.selectedStudent) return;
    store.updateStudentProfile(this.data.selectedStudent.id, {
      name: this.data.editName.trim() || this.data.selectedStudent.name,
      note: this.data.editNote.trim()
    });
    this.refresh();
    wx.showToast({ title: "已保存", icon: "success" });
  },

  removeStudent() {
    if (!this.data.selectedStudent) return;
    store.removeClassroomMember(this.data.selectedStudent.id);
    this.setData({ selectedStudent: null, editName: "", editNote: "" });
    this.refresh();
    wx.showToast({ title: "已移除", icon: "success" });
  },

  addByTeacher() {
    if (!this.data.selectedPackageStudentId) {
      wx.showToast({ title: "请选择学生", icon: "none" });
      return;
    }
    const note = this.data.teacherPackageNote.trim() || `老师为${this.data.selectedPackageStudentName}添加20课时包`;
    wx.showModal({
      title: "确认添加课时包",
      content: `将为${this.data.selectedPackageStudentName}添加 20 课时包。添加后如需撤销，需要学生确认。`,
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
  }
});
