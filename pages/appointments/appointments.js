const store = require("../../utils/store");
const format = require("../../utils/format");

const WEEKDAYS = [
  { label: "一", value: 1 },
  { label: "二", value: 2 },
  { label: "三", value: 3 },
  { label: "四", value: 4 },
  { label: "五", value: 5 },
  { label: "六", value: 6 },
  { label: "日", value: 0 }
];

const DAY_PARTS = {
  full: {
    label: "全天",
    start: "10:00",
    end: "17:00",
    ranges: [
      { label: "上午", start: "10:00", end: "12:00" },
      { label: "下午", start: "13:00", end: "17:00" }
    ]
  },
  morning: { label: "上午", start: "10:00", end: "12:00" },
  afternoon: { label: "下午", start: "13:00", end: "17:00" },
  evening: { label: "晚上", start: "18:30", end: "21:00" },
  custom: { label: "自定义", start: "10:00", end: "17:00" }
};

function parseLocalDateTime(value) {
  const normalized = value.trim().replace(/-/g, "/");
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function dateOnly(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function combineDateTime(date, timeText) {
  return parseLocalDateTime(`${dateOnly(date)} ${timeText}`);
}

function statusText(status) {
  if (status === "pending") return "待确认";
  if (status === "confirmed") return "已确认";
  if (status === "cancelled") return "已取消";
  if (status === "rejected") return "已拒绝";
  return status;
}

function slotStatusText(status) {
  if (status === "open") return "可预约";
  if (status === "booked") return "已占用";
  if (status === "closed") return "已关闭";
  return status;
}

function startOfWeek(date) {
  const result = new Date(date);
  const day = result.getDay() || 7;
  result.setDate(result.getDate() - day + 1);
  result.setHours(0, 0, 0, 0);
  return result;
}

function sameDay(a, b) {
  const left = new Date(a);
  const right = new Date(b);
  return left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate();
}

function getStudentName(students, id) {
  const student = students.find((item) => item.id === id);
  return student ? student.name : "指定学生";
}

Page({
  data: {
    role: "student",
    viewMode: "overview",
    selectedSlotId: "",
    rangeWeeks: 1,
    weekOptions: WEEKDAYS.map((item) => ({ ...item, selected: item.value >= 1 && item.value <= 5 })),
    dayPart: "full",
    dayPartOptions: Object.keys(DAY_PARTS).map((key) => ({ key, label: DAY_PARTS[key].label })),
    customStart: "10:00",
    customEnd: "17:00",
    note: "",
    slotScope: "public",
    lockedStudentId: "",
    selectedStudentIndex: 0,
    selectedStudentName: "",
    teacherStudents: [],
    previewSlots: [],
    slots: [],
    overviewSlots: [],
    bookableSlots: [],
    appointments: [],
    pendingAppointments: [],
    openCount: 0,
    fixedCount: 0,
    bookedCount: 0,
    calendarDays: [],
    selectedCalendarDate: "",
    selectedCalendarText: "",
    selectedCalendarSlots: [],
    weekRangeText: "",
    timeRangeHint: "全天将生成 10:00-12:00、13:00-17:00 两个时段，中午休息 1 小时"
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const role = store.getCurrentRole();
    const state = store.getState();
    const teacherStudents = store.getTeacherStudents().filter((item) => item.status !== "disabled");
    const slots = (state.availabilitySlots || [])
      .map((item) => {
        const lockedName = item.lockedStudentId ? getStudentName(teacherStudents, item.lockedStudentId) : "";
        return {
          ...item,
          title: item.title || item.topicTemplate || "可预约时段",
          timeText: `${format.formatDateTime(item.startTime)} - ${format.formatDateTime(item.endTime)}`,
          statusText: slotStatusText(item.status),
          lockText: item.lockedStudentId ? `指定：${lockedName}` : "公开可约",
          lockedName,
          isFixed: Boolean(item.lockedStudentId),
          isBooked: item.status === "booked",
          calendarClass: item.status === "booked" ? "busy" : item.lockedStudentId ? "fixed" : item.status === "open" ? "open" : "closed"
        };
      })
      .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
    const bookableSlots = slots.filter((item) => (
      item.status === "open" &&
      (!item.lockedStudentId || item.lockedStudentId === state.student.id)
    ));
    const appointments = (state.appointments || []).map((item) => ({
      ...item,
      topic: item.topic || "可预约时段",
      timeText: `${format.formatDateTime(item.startTime)} - ${format.formatDateTime(item.endTime)}`,
      statusText: statusText(item.status)
    }));
    const now = new Date();
    const upcomingSlots = slots.filter((item) => new Date(item.endTime) >= now);

    const selectedCalendarDate = this.data.selectedCalendarDate || dateOnly(new Date());
    const calendarDays = this.buildCalendarDays(slots, selectedCalendarDate);
    const selectedCalendarSlots = slots.filter((item) => sameDay(item.startTime, selectedCalendarDate));

    this.setData({
      role,
      teacherStudents,
      slots,
      overviewSlots: upcomingSlots.slice(0, 3),
      bookableSlots,
      appointments,
      pendingAppointments: appointments.filter((item) => item.status === "pending"),
      openCount: slots.filter((item) => item.status === "open" && !item.lockedStudentId).length,
      fixedCount: slots.filter((item) => item.lockedStudentId).length,
      bookedCount: slots.filter((item) => item.status === "booked").length,
      selectedCalendarDate,
      selectedCalendarText: this.buildSelectedCalendarText(selectedCalendarDate),
      selectedCalendarSlots,
      calendarDays,
      weekRangeText: this.buildWeekRangeText()
    });
    this.ensureLockedStudent();
    this.updatePreview();
  },

  buildWeekRangeText() {
    const start = startOfWeek(new Date());
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return `${start.getMonth() + 1}月${start.getDate()}日 - ${end.getMonth() + 1}月${end.getDate()}日`;
  },

  buildSelectedCalendarText(value) {
    const date = new Date(`${value} 00:00`.replace(/-/g, "/"));
    if (Number.isNaN(date.getTime())) return "已选日期";
    const weekday = WEEKDAYS.find((item) => item.value === date.getDay());
    return `${date.getMonth() + 1}月${date.getDate()}日 周${weekday ? weekday.label : ""}`;
  },

  buildCalendarDays(slots, selectedDate) {
    const weekStart = startOfWeek(new Date());
    return WEEKDAYS.map((weekday, index) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + index);
      const dateValue = dateOnly(date);
      const daySlots = slots.filter((item) => sameDay(item.startTime, date));
      const primary = daySlots.find((item) => item.status === "booked") || daySlots.find((item) => item.lockedStudentId) || daySlots[0];
      return {
        key: `${dateValue}-${weekday.value}`,
        dateValue,
        label: weekday.label,
        dateText: `${date.getMonth() + 1}/${date.getDate()}`,
        slotCount: daySlots.length,
        className: `${primary ? primary.calendarClass : ""}${dateValue === selectedDate ? " selected" : ""}`,
        title: primary ? `${pad(new Date(primary.startTime).getHours())}:${pad(new Date(primary.startTime).getMinutes())}-${pad(new Date(primary.endTime).getHours())}:${pad(new Date(primary.endTime).getMinutes())}` : "暂无时段",
        desc: primary ? primary.lockText : "未设置"
      };
    });
  },

  ensureLockedStudent() {
    if (this.data.slotScope !== "locked") return;
    const students = this.data.teacherStudents;
    if (!students.length) {
      this.setData({ lockedStudentId: "", selectedStudentIndex: 0, selectedStudentName: "" });
      return;
    }
    const index = students.findIndex((item) => item.id === this.data.lockedStudentId);
    if (index >= 0) {
      this.setData({ selectedStudentIndex: index, selectedStudentName: students[index].name });
      return;
    }
    this.setData({ lockedStudentId: students[0].id, selectedStudentIndex: 0, selectedStudentName: students[0].name });
  },

  showOverview() {
    this.setData({ viewMode: "overview" });
  },

  showBatch() {
    this.setData({ viewMode: "batch" });
    this.updatePreview();
  },

  showCalendar() {
    this.setData({ viewMode: "calendar" });
  },

  selectCalendarDay(event) {
    const selectedCalendarDate = event.currentTarget.dataset.date;
    const selectedCalendarSlots = this.data.slots.filter((item) => sameDay(item.startTime, selectedCalendarDate));
    this.setData({
      selectedCalendarDate,
      selectedCalendarText: this.buildSelectedCalendarText(selectedCalendarDate),
      selectedCalendarSlots,
      calendarDays: this.buildCalendarDays(this.data.slots, selectedCalendarDate)
    });
  },

  setOneWeek() {
    this.setData({ rangeWeeks: 1 });
    this.updatePreview();
  },

  setTwoWeeks() {
    this.setData({ rangeWeeks: 2 });
    this.updatePreview();
  },

  toggleWeekday(event) {
    const value = Number(event.currentTarget.dataset.value);
    const weekOptions = this.data.weekOptions.map((item) => (
      item.value === value ? { ...item, selected: !item.selected } : item
    ));
    this.setData({ weekOptions });
    this.updatePreview();
  },

  setDayPart(event) {
    const dayPart = event.currentTarget.dataset.key;
    const part = DAY_PARTS[dayPart];
    this.setData({
      dayPart,
      customStart: part.start,
      customEnd: part.end,
      timeRangeHint: this.buildTimeRangeHint(dayPart, part)
    });
    this.updatePreview();
  },

  onCustomStartInput(event) {
    this.setData({
      customStart: event.detail.value,
      dayPart: "custom",
      timeRangeHint: this.buildTimeRangeHint("custom", DAY_PARTS.custom)
    });
    this.updatePreview();
  },

  onCustomEndInput(event) {
    this.setData({
      customEnd: event.detail.value,
      dayPart: "custom",
      timeRangeHint: this.buildTimeRangeHint("custom", DAY_PARTS.custom)
    });
    this.updatePreview();
  },

  onNoteInput(event) {
    this.setData({ note: event.detail.value });
  },

  setPublicSlot() {
    this.setData({ slotScope: "public", lockedStudentId: "" });
    this.updatePreview();
  },

  setLockedSlot() {
    const students = this.data.teacherStudents;
    this.setData({
      slotScope: "locked",
      lockedStudentId: students[0] ? students[0].id : "",
      selectedStudentIndex: 0,
      selectedStudentName: students[0] ? students[0].name : ""
    });
    this.updatePreview();
  },

  onStudentPickerChange(event) {
    const selectedStudentIndex = Number(event.detail.value);
    const student = this.data.teacherStudents[selectedStudentIndex];
    this.setData({
      selectedStudentIndex,
      lockedStudentId: student ? student.id : "",
      selectedStudentName: student ? student.name : ""
    });
    this.updatePreview();
  },

  buildTimeRangeHint(dayPart, part) {
    if (dayPart === "full") {
      return "全天将生成 10:00-12:00、13:00-17:00 两个时段，中午休息 1 小时";
    }
    return `${part.label}将生成 ${part.start}-${part.end} 1 个时段`;
  },

  getSelectedTimeRanges() {
    const part = DAY_PARTS[this.data.dayPart] || DAY_PARTS.custom;
    if (part.ranges) return part.ranges;
    return [{ label: part.label, start: this.data.customStart, end: this.data.customEnd }];
  },

  buildPreviewSlots() {
    const selectedDays = this.data.weekOptions.filter((item) => item.selected).map((item) => item.value);
    if (!selectedDays.length) return [];

    const now = new Date();
    const timeRanges = this.getSelectedTimeRanges();
    const days = this.data.rangeWeeks * 7;
    const slots = [];
    const lockedStudentId = this.data.slotScope === "locked" ? this.data.lockedStudentId : "";
    const lockedStudent = this.data.teacherStudents.find((item) => item.id === lockedStudentId);

    for (let offset = 0; offset < days; offset += 1) {
      const date = new Date(now);
      date.setDate(now.getDate() + offset + 1);
      if (!selectedDays.includes(date.getDay())) continue;

      timeRanges.forEach((range) => {
        const start = combineDateTime(date, range.start);
        const end = combineDateTime(date, range.end);
        if (!start || !end || end <= start) return;

        slots.push({
          startTime: start.toISOString(),
          endTime: end.toISOString(),
          title: "可预约时段",
          note: this.data.note.trim(),
          lockedStudentId,
          previewText: `${format.formatDateTime(start.toISOString())} - ${format.formatDateTime(end.toISOString())}${lockedStudent ? ` · 指定${lockedStudent.name}` : " · 公开可约"}`
        });
      });
    }

    return slots;
  },

  updatePreview() {
    this.setData({ previewSlots: this.buildPreviewSlots() });
  },

  createBatchSlots() {
    const previewSlots = this.buildPreviewSlots();
    if (!previewSlots.length) {
      wx.showToast({ title: "请设置有效时段", icon: "none" });
      return;
    }
    if (this.data.slotScope === "locked" && !this.data.lockedStudentId) {
      wx.showToast({ title: "请选择学生", icon: "none" });
      return;
    }

    store.createAvailabilitySlots(previewSlots.map(({ previewText, ...item }) => item));
    this.setData({ note: "", selectedSlotId: "", viewMode: "overview" });
    this.refresh();
    wx.showToast({ title: `已生成${previewSlots.length}个时段`, icon: "success" });
  },

  selectSlot(event) {
    this.setData({ selectedSlotId: event.currentTarget.dataset.id });
  },

  bookSelectedSlot() {
    const state = store.getState();
    const slot = (state.availabilitySlots || []).find((item) => item.id === this.data.selectedSlotId);
    if (!slot) {
      wx.showToast({ title: "请选择时段", icon: "none" });
      return;
    }

    const appointment = store.createAppointment({
      slotId: slot.id,
      startTime: slot.startTime,
      endTime: slot.endTime,
      topic: "可预约时段",
      note: this.data.note.trim() || slot.note
    }, "student");

    if (!appointment) {
      wx.showToast({ title: "该时段不可预约", icon: "none" });
      this.refresh();
      return;
    }

    this.setData({ selectedSlotId: "", note: "" });
    this.refresh();
    wx.showToast({ title: "已提交预约", icon: "success" });
  },

  closeSlot(event) {
    store.closeAvailabilitySlot(event.currentTarget.dataset.id);
    this.refresh();
    wx.showToast({ title: "已关闭", icon: "success" });
  },

  reopenSlot(event) {
    store.reopenAvailabilitySlot(event.currentTarget.dataset.id);
    this.refresh();
    wx.showToast({ title: "已开放", icon: "success" });
  },

  confirm(event) {
    store.updateAppointmentStatus(event.currentTarget.dataset.id, "confirmed");
    this.refresh();
    wx.showToast({ title: "已确认", icon: "success" });
  },

  reject(event) {
    store.updateAppointmentStatus(event.currentTarget.dataset.id, "rejected");
    this.refresh();
    wx.showToast({ title: "已拒绝", icon: "success" });
  },

  cancel(event) {
    store.updateAppointmentStatus(event.currentTarget.dataset.id, "cancelled");
    this.refresh();
    wx.showToast({ title: "已取消", icon: "success" });
  }
});
