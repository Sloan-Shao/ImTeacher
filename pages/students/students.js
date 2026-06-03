const store = require("../../utils/store");
const format = require("../../utils/format");

Page({
  data: {
    students: [],
    selectedStudent: null,
    editName: "",
    editNote: ""
  },

  onShow() {
    this.refresh();
  },

  refresh() {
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
    this.setData({ students });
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
  }
});
