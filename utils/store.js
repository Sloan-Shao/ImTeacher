const STORAGE_KEY = "imteacher_state_v1";
const PACKAGE_MINUTES = 20 * 60;

const EXTRA_STUDENTS = [
  {
    id: "student_004",
    name: "赵同学",
    phone: "13900000003",
    note: "周一晚上较方便",
    status: "active",
    mockRemainingMinutes: 1020
  },
  {
    id: "student_005",
    name: "孙同学",
    phone: "13900000004",
    note: "周末上午优先",
    status: "active",
    mockRemainingMinutes: 1260
  },
  {
    id: "student_006",
    name: "周同学",
    phone: "13900000005",
    note: "近期需要补课",
    status: "active",
    mockRemainingMinutes: 360
  },
  {
    id: "student_007",
    name: "吴同学",
    phone: "13900000006",
    note: "时间不固定，提前预约",
    status: "active",
    mockRemainingMinutes: 780
  },
  {
    id: "student_008",
    name: "郑同学",
    phone: "13900000007",
    note: "周四下午较稳定",
    status: "active",
    mockRemainingMinutes: 240
  },
  {
    id: "student_009",
    name: "冯同学",
    phone: "13900000008",
    note: "新加入课堂",
    status: "active",
    mockRemainingMinutes: 1200
  }
];

function nowIso() {
  return new Date().toISOString();
}

function createSeedState() {
  return {
    teacher: {
      id: "teacher_001",
      name: "林老师",
      phone: "13800000000"
    },
    student: {
      id: "student_001",
      name: "陈同学",
      phone: "13900000000"
    },
    students: [
      {
        id: "student_001",
        name: "陈同学",
        phone: "13900000000",
        note: "周三晚上固定上课",
        status: "active"
      },
      {
        id: "student_002",
        name: "李同学",
        phone: "13900000001",
        note: "周二下午优先",
        status: "active",
        mockRemainingMinutes: 510
      },
      {
        id: "student_003",
        name: "王同学",
        phone: "13900000002",
        note: "待确认课时包入账",
        status: "active",
        mockRemainingMinutes: 90
      },
      ...EXTRA_STUDENTS
    ],
    classroom: {
      id: "classroom_001",
      teacherId: "teacher_001",
      name: "林老师一对一课堂",
      inviteCode: "LIN2026",
      status: "active",
      createdAt: nowIso()
    },
    classroomMembers: [
      {
        id: "member_001",
        classroomId: "classroom_001",
        teacherId: "teacher_001",
        studentId: "student_001",
        status: "approved",
        joinedAt: nowIso()
      }
    ],
    joinRequests: [
      {
        id: "join_001",
        classroomId: "classroom_001",
        teacherId: "teacher_001",
        studentId: "student_001",
        studentName: "陈同学",
        inviteCode: "LIN2026",
        note: "已和老师微信沟通过",
        status: "pending",
        createdAt: nowIso()
      }
    ],
    packages: [
      {
        id: "pkg_001",
        title: "20课时包",
        purchasedMinutes: PACKAGE_MINUTES,
        remainingMinutes: 735,
        purchasedAt: "2026-05-01T02:00:00.000Z",
        status: "active"
      }
    ],
    activeSession: null,
    sessions: [
      {
        id: "session_001",
        teacherId: "teacher_001",
        studentId: "student_001",
        startTime: "2026-05-08T11:00:00.000Z",
        endTime: "2026-05-08T12:25:00.000Z",
        durationMinutes: 85,
        deductedMinutes: 85,
        status: "completed",
        source: "normal",
        note: "本次上课记录",
        createdAt: "2026-05-08T12:25:00.000Z"
      },
      {
        id: "session_002",
        teacherId: "teacher_001",
        studentId: "student_001",
        startTime: "2026-05-12T10:30:00.000Z",
        endTime: "2026-05-12T12:00:00.000Z",
        durationMinutes: 90,
        deductedMinutes: 90,
        status: "completed",
        source: "makeup",
        note: "学生忘记下课，老师补签确认",
        createdAt: "2026-05-12T12:05:00.000Z"
      }
    ],
    appointments: [
      {
        id: "appt_001",
        slotId: "slot_001",
        teacherId: "teacher_001",
        studentId: "student_001",
        startTime: "2026-05-20T11:00:00.000Z",
        endTime: "2026-05-20T12:30:00.000Z",
        topic: "可预约时段",
        note: "准备作文素材",
        status: "confirmed",
        createdBy: "teacher",
        createdAt: nowIso()
      },
      {
        id: "appt_002",
        teacherId: "teacher_001",
        studentId: "student_001",
        startTime: "2026-05-22T10:00:00.000Z",
        endTime: "2026-05-22T11:00:00.000Z",
        topic: "可预约时段",
        note: "学生申请预约",
        status: "pending",
        createdBy: "student",
        createdAt: nowIso()
      }
    ],
    availabilitySlots: [
      {
        id: "slot_001",
        teacherId: "teacher_001",
        startTime: "2026-05-20T11:00:00.000Z",
        endTime: "2026-05-20T12:30:00.000Z",
        title: "可预约时段",
        note: "固定给陈同学",
        lockedStudentId: "student_001",
        status: "booked",
        appointmentId: "appt_001",
        createdAt: nowIso()
      },
      {
        id: "slot_002",
        teacherId: "teacher_001",
        startTime: "2026-05-22T10:00:00.000Z",
        endTime: "2026-05-22T11:00:00.000Z",
        title: "可预约时段",
        note: "公开可约",
        lockedStudentId: "",
        status: "open",
        createdAt: nowIso()
      },
      {
        id: "slot_003",
        teacherId: "teacher_001",
        startTime: "2026-05-24T12:00:00.000Z",
        endTime: "2026-05-24T13:00:00.000Z",
        title: "可预约时段",
        note: "仅陈同学可约",
        lockedStudentId: "student_001",
        status: "open",
        createdAt: nowIso()
      }
    ],
    makeupRequests: [
      {
        id: "makeup_001",
        studentId: "student_001",
        startTime: "2026-05-15T09:00:00.000Z",
        endTime: "2026-05-15T10:10:00.000Z",
        durationMinutes: 70,
        reason: "课后忘记点击下课",
        status: "pending",
        createdAt: nowIso()
      }
    ],
    balanceLogs: [
      {
        id: "log_001",
        studentId: "student_001",
        teacherId: "teacher_001",
        type: "deduct",
        changeMinutes: -85,
        beforeMinutes: 910,
        afterMinutes: 825,
        refId: "session_001",
        note: "本次上课记录",
        createdAt: "2026-05-08T12:25:00.000Z"
      },
      {
        id: "log_002",
        studentId: "student_001",
        teacherId: "teacher_001",
        type: "makeup_deduct",
        changeMinutes: -90,
        beforeMinutes: 825,
        afterMinutes: 735,
        refId: "session_002",
        note: "学生忘记下课，老师补签确认",
        createdAt: "2026-05-12T12:05:00.000Z"
      }
    ],
    packageRequests: [
      {
        id: "pkg_req_001",
        studentId: "student_001",
        minutes: PACKAGE_MINUTES,
        note: "微信转账后提交入账申请",
        status: "pending",
        createdAt: nowIso()
      }
    ],
    packageCancelRequests: []
  };
}

function ensureSeedData() {
  const existing = wx.getStorageSync(STORAGE_KEY);
  if (!existing) {
    wx.setStorageSync(STORAGE_KEY, createSeedState());
    return;
  }

  let changed = false;
  const state = existing;
  ensureCollections(state);
  changed = ensureExampleStudents(state) || changed;
  if (!state.availabilitySlots.length) {
    state.availabilitySlots = createSeedState().availabilitySlots;
    changed = true;
  }
  if (changed) {
    wx.setStorageSync(STORAGE_KEY, state);
  }
}

function getState() {
  ensureSeedData();
  return wx.getStorageSync(STORAGE_KEY);
}

function getCurrentRole() {
  const app = getApp();
  return app.globalData.currentUser && app.globalData.currentUser.role
    ? app.globalData.currentUser.role
    : "student";
}

function setState(state) {
  wx.setStorageSync(STORAGE_KEY, state);
}

function getActivePackage(state) {
  return state.packages.find((item) => item.status === "active");
}

function ensureCollections(state) {
  state.appointments = state.appointments || [];
  state.availabilitySlots = state.availabilitySlots || [];
  state.balanceLogs = state.balanceLogs || [];
  state.classroom = state.classroom || createSeedState().classroom;
  state.classroomMembers = state.classroomMembers || [];
  state.joinRequests = state.joinRequests || [];
  state.students = state.students || [state.student];
  state.packageRequests = state.packageRequests || [];
  state.packageCancelRequests = state.packageCancelRequests || [];
  state.makeupRequests = state.makeupRequests || [];
}

function ensureExampleStudents(state) {
  state.students = state.students || [];
  let changed = false;
  EXTRA_STUDENTS.forEach((student) => {
    if (!state.students.some((item) => item.id === student.id)) {
      state.students.push({ ...student });
      changed = true;
    }
  });
  return changed;
}

function createId(prefix) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}

function addBalanceLog(state, payload) {
  state.balanceLogs = state.balanceLogs || [];
  state.balanceLogs.unshift({
    id: createId("log"),
    studentId: payload.studentId || state.student.id,
    teacherId: state.teacher.id,
    createdAt: nowIso(),
    ...payload
  });
}

function startSession() {
  const state = getState();
  if (state.activeSession) {
    return state.activeSession;
  }

  state.activeSession = {
    id: createId("session"),
    teacherId: state.teacher.id,
    studentId: state.student.id,
    startTime: nowIso()
  };
  setState(state);
  return state.activeSession;
}

function finishSession(note) {
  const state = getState();
  ensureCollections(state);
  if (!state.activeSession) {
    return null;
  }

  const endTime = nowIso();
  const startTime = state.activeSession.startTime;
  const durationMinutes = Math.max(
    1,
    Math.ceil((new Date(endTime).getTime() - new Date(startTime).getTime()) / 60000)
  );

  const session = {
    ...state.activeSession,
    endTime,
    durationMinutes,
    deductedMinutes: 0,
    status: "pending_confirm",
    source: "normal",
    note: note || "",
    createdAt: endTime
  };

  state.sessions.unshift(session);
  state.activeSession = null;
  setState(state);
  return session;
}

function confirmSession(id) {
  const state = getState();
  ensureCollections(state);
  const session = state.sessions.find((item) => item.id === id);
  if (!session || session.status !== "pending_confirm") {
    return null;
  }

  const activePackage = getActivePackage(state);
  const deductedMinutes = activePackage ? Math.min(activePackage.remainingMinutes, session.durationMinutes) : 0;
  if (activePackage) {
    const beforeMinutes = activePackage.remainingMinutes;
    activePackage.remainingMinutes = Math.max(0, activePackage.remainingMinutes - deductedMinutes);
    if (activePackage.remainingMinutes === 0) {
      activePackage.status = "used_up";
    }
    addBalanceLog(state, {
      type: "deduct",
      changeMinutes: -deductedMinutes,
      beforeMinutes,
      afterMinutes: activePackage.remainingMinutes,
      refId: session.id,
      note: session.note || "老师确认扣课"
    });
  }

  session.deductedMinutes = deductedMinutes;
  session.status = "completed";
  session.confirmedAt = nowIso();
  setState(state);
  return session;
}

function rejectSession(id) {
  const state = getState();
  ensureCollections(state);
  const session = state.sessions.find((item) => item.id === id);
  if (!session || session.status !== "pending_confirm") {
    return null;
  }
  session.status = "cancelled";
  session.cancelledAt = nowIso();
  setState(state);
  return session;
}

function getStudentRemainingMinutes(state, studentId) {
  if (studentId === state.student.id) {
    const activePackage = getActivePackage(state);
    return activePackage ? activePackage.remainingMinutes : 0;
  }
  const student = state.students.find((item) => item.id === studentId);
  return student ? (student.mockRemainingMinutes || 0) : 0;
}

function setStudentRemainingMinutes(state, studentId, minutes) {
  if (studentId === state.student.id) {
    return;
  }
  const student = state.students.find((item) => item.id === studentId);
  if (student) {
    student.mockRemainingMinutes = minutes;
  }
}

function addPackage(source, note, studentId) {
  const state = getState();
  ensureCollections(state);
  const targetStudentId = studentId || state.student.id;
  const beforeMinutes = getStudentRemainingMinutes(state, targetStudentId);
  const afterMinutes = beforeMinutes + PACKAGE_MINUTES;

  const packageItem = {
    id: createId("pkg"),
    studentId: targetStudentId,
    title: "20课时包",
    purchasedMinutes: PACKAGE_MINUTES,
    remainingMinutes: PACKAGE_MINUTES,
    purchasedAt: nowIso(),
    source: source || "teacher_add",
    note: note || "",
    status: "active"
  };
  state.packages.unshift(packageItem);
  if (targetStudentId !== state.student.id) {
    setStudentRemainingMinutes(state, targetStudentId, afterMinutes);
  }
  addBalanceLog(state, {
    studentId: targetStudentId,
    type: "package_credit",
    changeMinutes: PACKAGE_MINUTES,
    beforeMinutes,
    afterMinutes,
    refId: packageItem.id,
    note: note || "老师主动添加课时包"
  });
  setState(state);
  return packageItem;
}

function createPackageRequest(note) {
  const state = getState();
  ensureCollections(state);
  const request = {
    id: createId("pkg_req"),
    studentId: state.student.id,
    minutes: PACKAGE_MINUTES,
    note: note || "",
    status: "pending",
    createdAt: nowIso()
  };
  state.packageRequests.unshift(request);
  setState(state);
  return request;
}

function approvePackageRequest(id) {
  const state = getState();
  ensureCollections(state);
  const request = state.packageRequests.find((item) => item.id === id);
  if (!request || request.status !== "pending") {
    return null;
  }

  const beforeMinutes = getStudentRemainingMinutes(state, request.studentId);
  const afterMinutes = beforeMinutes + PACKAGE_MINUTES;
  const packageItem = {
    id: createId("pkg"),
    studentId: request.studentId,
    title: "20课时包",
    purchasedMinutes: PACKAGE_MINUTES,
    remainingMinutes: PACKAGE_MINUTES,
    purchasedAt: nowIso(),
    source: "student_request",
    requestId: request.id,
    note: request.note,
    status: "active"
  };
  state.packages.unshift(packageItem);
  if (request.studentId !== state.student.id) {
    setStudentRemainingMinutes(state, request.studentId, afterMinutes);
  }
  request.status = "approved";
  request.reviewedAt = nowIso();
  addBalanceLog(state, {
    studentId: request.studentId,
    type: "package_credit",
    changeMinutes: PACKAGE_MINUTES,
    beforeMinutes,
    afterMinutes,
    refId: packageItem.id,
    note: request.note || "学生申请确认入账"
  });
  setState(state);
  return packageItem;
}

function rejectPackageRequest(id) {
  const state = getState();
  ensureCollections(state);
  const request = state.packageRequests.find((item) => item.id === id);
  if (!request || request.status !== "pending") {
    return null;
  }
  request.status = "rejected";
  request.reviewedAt = nowIso();
  setState(state);
  return request;
}

function createPackageCancelRequest(packageId, reason) {
  const state = getState();
  ensureCollections(state);
  const packageItem = state.packages.find((item) => item.id === packageId);
  if (!packageItem || packageItem.status === "cancelled") {
    return null;
  }
  const existing = state.packageCancelRequests.find((item) => (
    item.packageId === packageId && item.status === "pending"
  ));
  if (existing) {
    return existing;
  }
  const request = {
    id: createId("pkg_cancel"),
    packageId,
    studentId: packageItem.studentId || state.student.id,
    packageTitle: packageItem.title || "20课时包",
    minutes: packageItem.purchasedMinutes || PACKAGE_MINUTES,
    reason: reason || "老师申请撤销误添加的课时包",
    status: "pending",
    createdAt: nowIso()
  };
  state.packageCancelRequests.unshift(request);
  setState(state);
  return request;
}

function approvePackageCancelRequest(id) {
  const state = getState();
  ensureCollections(state);
  const request = state.packageCancelRequests.find((item) => item.id === id);
  if (!request || request.status !== "pending") {
    return null;
  }
  const packageItem = state.packages.find((item) => item.id === request.packageId);
  const beforeMinutes = getStudentRemainingMinutes(state, request.studentId);
  const deductMinutes = Math.min(beforeMinutes, request.minutes || PACKAGE_MINUTES);
  const afterMinutes = Math.max(0, beforeMinutes - deductMinutes);
  if (request.studentId === state.student.id && packageItem) {
    packageItem.remainingMinutes = Math.max(0, (packageItem.remainingMinutes || 0) - deductMinutes);
  } else {
    setStudentRemainingMinutes(state, request.studentId, afterMinutes);
  }
  if (packageItem) {
    packageItem.status = "cancelled";
    packageItem.cancelledAt = nowIso();
    packageItem.cancelRequestId = request.id;
  }
  request.status = "approved";
  request.reviewedAt = nowIso();
  addBalanceLog(state, {
    studentId: request.studentId,
    type: "package_cancel",
    changeMinutes: -deductMinutes,
    beforeMinutes,
    afterMinutes,
    refId: request.id,
    note: request.reason || "学生同意撤销课时包"
  });
  setState(state);
  return request;
}

function rejectPackageCancelRequest(id) {
  const state = getState();
  ensureCollections(state);
  const request = state.packageCancelRequests.find((item) => item.id === id);
  if (!request || request.status !== "pending") {
    return null;
  }
  request.status = "rejected";
  request.reviewedAt = nowIso();
  setState(state);
  return request;
}

function createMakeupRequest(payload) {
  const state = getState();
  ensureCollections(state);
  const request = {
    id: createId("makeup"),
    studentId: state.student.id,
    status: "pending",
    createdAt: nowIso(),
    ...payload
  };
  state.makeupRequests.unshift(request);
  setState(state);
  return request;
}

function approveMakeupRequest(id) {
  const state = getState();
  ensureCollections(state);
  const request = state.makeupRequests.find((item) => item.id === id);
  if (!request || request.status !== "pending") {
    return null;
  }

  const activePackage = getActivePackage(state);
  const deductedMinutes = activePackage ? Math.min(activePackage.remainingMinutes, request.durationMinutes) : 0;
  if (activePackage) {
    const beforeMinutes = activePackage.remainingMinutes;
    activePackage.remainingMinutes = Math.max(0, activePackage.remainingMinutes - deductedMinutes);
    if (activePackage.remainingMinutes === 0) {
      activePackage.status = "used_up";
    }
    addBalanceLog(state, {
      type: "makeup_deduct",
      changeMinutes: -deductedMinutes,
      beforeMinutes,
      afterMinutes: activePackage.remainingMinutes,
      refId: request.id,
      note: request.reason
    });
  }

  request.status = "approved";
  request.reviewedAt = nowIso();
  const session = {
    id: createId("session"),
    teacherId: state.teacher.id,
    studentId: state.student.id,
    startTime: request.startTime,
    endTime: request.endTime,
    durationMinutes: request.durationMinutes,
    deductedMinutes,
    status: "completed",
    source: "makeup",
    note: request.reason,
    createdAt: request.reviewedAt
  };
  state.sessions.unshift(session);
  setState(state);
  return session;
}

function rejectMakeupRequest(id) {
  const state = getState();
  ensureCollections(state);
  const request = state.makeupRequests.find((item) => item.id === id);
  if (!request || request.status !== "pending") {
    return null;
  }
  request.status = "rejected";
  request.reviewedAt = nowIso();
  setState(state);
  return request;
}

function createAppointment(payload, createdBy) {
  const state = getState();
  ensureCollections(state);
  const slot = payload.slotId ? state.availabilitySlots.find((item) => item.id === payload.slotId) : null;
  if (slot && (slot.status !== "open" || (slot.lockedStudentId && slot.lockedStudentId !== state.student.id))) {
    return null;
  }

  const appointment = {
    id: createId("appt"),
    teacherId: state.teacher.id,
    studentId: state.student.id,
    status: createdBy === "teacher" ? "confirmed" : "pending",
    createdBy,
    createdAt: nowIso(),
    ...payload
  };
  state.appointments.unshift(appointment);
  if (slot) {
    slot.status = "booked";
    slot.appointmentId = appointment.id;
  }
  setState(state);
  return appointment;
}

function updateAppointmentStatus(id, status) {
  const state = getState();
  ensureCollections(state);
  const appointment = state.appointments.find((item) => item.id === id);
  if (!appointment) {
    return null;
  }
  appointment.status = status;
  appointment.reviewedAt = nowIso();
  if (status === "cancelled" || status === "rejected") {
    const slot = appointment.slotId ? state.availabilitySlots.find((item) => item.id === appointment.slotId) : null;
    if (slot && slot.appointmentId === appointment.id) {
      slot.status = "open";
      delete slot.appointmentId;
    }
  }
  setState(state);
  return appointment;
}

function rescheduleAppointment(id, payload) {
  const state = getState();
  ensureCollections(state);
  const appointment = state.appointments.find((item) => item.id === id);
  if (!appointment) {
    return null;
  }
  appointment.startTime = payload.startTime;
  appointment.endTime = payload.endTime;
  appointment.topic = payload.topic || appointment.topic;
  appointment.note = payload.note || appointment.note;
  appointment.status = "pending";
  appointment.updatedAt = nowIso();
  setState(state);
  return appointment;
}

function createAvailabilitySlot(payload) {
  const state = getState();
  ensureCollections(state);
  const slot = {
    id: createId("slot"),
    teacherId: state.teacher.id,
    status: "open",
    createdAt: nowIso(),
    ...payload
  };
  state.availabilitySlots.unshift(slot);
  setState(state);
  return slot;
}

function createAvailabilitySlots(slots) {
  const state = getState();
  ensureCollections(state);
  const created = slots.map((payload) => ({
    id: createId("slot"),
    teacherId: state.teacher.id,
    title: "可预约时段",
    status: "open",
    createdAt: nowIso(),
    ...payload
  }));
  state.availabilitySlots = [...created, ...state.availabilitySlots];
  setState(state);
  return created;
}

function closeAvailabilitySlot(id) {
  const state = getState();
  ensureCollections(state);
  const slot = state.availabilitySlots.find((item) => item.id === id);
  if (!slot || slot.status === "booked") {
    return null;
  }
  slot.status = "closed";
  slot.closedAt = nowIso();
  setState(state);
  return slot;
}

function reopenAvailabilitySlot(id) {
  const state = getState();
  ensureCollections(state);
  const slot = state.availabilitySlots.find((item) => item.id === id);
  if (!slot || slot.status === "booked") {
    return null;
  }
  slot.status = "open";
  slot.reopenedAt = nowIso();
  setState(state);
  return slot;
}

function createJoinRequest(inviteCode, note) {
  const state = getState();
  ensureCollections(state);
  if (inviteCode.trim().toUpperCase() !== state.classroom.inviteCode) {
    return null;
  }

  const existing = state.joinRequests.find((item) => (
    item.studentId === state.student.id &&
    item.classroomId === state.classroom.id &&
    item.status === "pending"
  ));
  if (existing) {
    return existing;
  }

  const request = {
    id: createId("join"),
    classroomId: state.classroom.id,
    teacherId: state.teacher.id,
    studentId: state.student.id,
    studentName: state.student.name,
    inviteCode: state.classroom.inviteCode,
    note: note || "",
    status: "pending",
    createdAt: nowIso()
  };
  state.joinRequests.unshift(request);
  setState(state);
  return request;
}

function approveJoinRequest(id) {
  const state = getState();
  ensureCollections(state);
  const request = state.joinRequests.find((item) => item.id === id);
  if (!request || request.status !== "pending") {
    return null;
  }

  request.status = "approved";
  request.reviewedAt = nowIso();
  const existingMember = state.classroomMembers.find((item) => (
    item.classroomId === request.classroomId && item.studentId === request.studentId
  ));
  if (!existingMember) {
    state.classroomMembers.unshift({
      id: createId("member"),
      classroomId: request.classroomId,
      teacherId: request.teacherId,
      studentId: request.studentId,
      status: "approved",
      joinedAt: nowIso()
    });
  }
  setState(state);
  return request;
}

function rejectJoinRequest(id) {
  const state = getState();
  ensureCollections(state);
  const request = state.joinRequests.find((item) => item.id === id);
  if (!request || request.status !== "pending") {
    return null;
  }
  request.status = "rejected";
  request.reviewedAt = nowIso();
  setState(state);
  return request;
}

function getTeacherStudents() {
  const state = getState();
  ensureCollections(state);
  const activePackage = getActivePackage(state);
  return state.students.map((student) => {
    const remainingMinutes = student.id === state.student.id
      ? (activePackage ? activePackage.remainingMinutes : 0)
      : (student.mockRemainingMinutes || 0);
    return {
      ...student,
      remainingMinutes,
      pendingPackageCount: student.id === state.student.id
        ? state.packageRequests.filter((item) => item.status === "pending").length
        : 0,
      pendingMakeupCount: student.id === state.student.id
        ? state.makeupRequests.filter((item) => item.status === "pending").length
        : 0
    };
  });
}

function updateStudentProfile(id, payload) {
  const state = getState();
  ensureCollections(state);
  const student = state.students.find((item) => item.id === id);
  if (!student) {
    return null;
  }
  Object.assign(student, payload);
  if (state.student.id === id) {
    Object.assign(state.student, payload);
  }
  setState(state);
  return student;
}

function removeClassroomMember(studentId) {
  const state = getState();
  ensureCollections(state);
  const member = state.classroomMembers.find((item) => item.studentId === studentId);
  if (member) {
    member.status = "removed";
    member.removedAt = nowIso();
  }
  const student = state.students.find((item) => item.id === studentId);
  if (student) {
    student.status = "disabled";
  }
  setState(state);
  return member || student || null;
}

module.exports = {
  PACKAGE_MINUTES,
  addPackage,
  approvePackageCancelRequest,
  approvePackageRequest,
  approveMakeupRequest,
  approveJoinRequest,
  confirmSession,
  closeAvailabilitySlot,
  createAvailabilitySlot,
  createAvailabilitySlots,
  createJoinRequest,
  createMakeupRequest,
  createAppointment,
  createPackageRequest,
  createPackageCancelRequest,
  ensureSeedData,
  finishSession,
  getActivePackage,
  getCurrentRole,
  getState,
  getTeacherStudents,
  removeClassroomMember,
  rescheduleAppointment,
  rejectPackageRequest,
  rejectPackageCancelRequest,
  rejectMakeupRequest,
  rejectJoinRequest,
  rejectSession,
  reopenAvailabilitySlot,
  updateStudentProfile,
  updateAppointmentStatus,
  startSession
};
