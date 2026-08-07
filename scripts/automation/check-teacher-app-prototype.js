const fs = require("node:fs");
const path = require("node:path");

const file = path.resolve(__dirname, "../../prototypes/teacher-app.html");
const html = fs.readFileSync(file, "utf8");
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

assert(html.includes('<meta charset="utf-8">'), "prototype must declare utf-8");
const tabbarStyleStart = html.indexOf(".tabbar {");
const tabbarStyleEnd = html.indexOf("}", tabbarStyleStart);
const tabbarStyle = html.slice(tabbarStyleStart, tabbarStyleEnd);
assert(tabbarStyle.includes("grid-template-columns: repeat(5, 1fr);"), "prototype must render five bottom-tab columns");
for (const text of ["课时管家", "教师端原型", "首页", "待办", "记录", "学生", "规则", "课堂邀请码", "学生详情"]) {
  assert(html.includes(text), `prototype missing Chinese text: ${text}`);
}
for (const tab of ["home", "todos", "records", "students", "rules"]) {
  assert(html.includes(`id: '${tab}'`) || html.includes(`setTab('${tab}')`), `prototype missing tab route: ${tab}`);
}
for (const interaction of ["onclick=\"setTab('todos')\"", "openTodoList", "openTodoDetail", "openStudentDetail", "openStudentEdit", "openStudentPackageEntry", "rulesView", "openRuleEditor", "calculateLessonHours", "renderRulePreview", "saveRule", "askResolve", "showModal", "showToast"]) {
  assert(html.includes(interaction), `prototype missing interaction: ${interaction}`);
}
for (const type of ["appointments", "sessions", "makeups", "joins", "packages"]) {
  assert(html.includes(type), `prototype missing todo type: ${type}`);
}
const todosViewStart = html.indexOf("function todosView()");
const todosViewEnd = html.indexOf("function recordsView()", todosViewStart);
const todosView = html.slice(todosViewStart, todosViewEnd);
assert(todosView.includes("todoOverviewSections"), "prototype todos tab must render overview sections");
assert(!todosView.includes("askResolve"), "prototype todos tab overview must not directly handle concrete todos");

const studentsViewStart = html.indexOf("function studentsView()");
const studentsViewEnd = html.indexOf("function openStudentDetail", studentsViewStart);
const studentsView = html.slice(studentsViewStart, studentsViewEnd);
assert(studentsView.includes("openStudentDetail"), "prototype students tab must link to student detail");
for (const forbidden of ["showModal", "showToast", "移除学生", "保存", "添加 20 课时包"]) {
  assert(!studentsView.includes(forbidden), `prototype students tab overview must not directly handle business action: ${forbidden}`);
}

const studentDetailStart = html.indexOf("function openStudentDetail");
const studentDetailEnd = html.indexOf("function openStudentEdit", studentDetailStart);
const studentDetail = html.slice(studentDetailStart, studentDetailEnd);
for (const required of ["学生详情", "student-summary", "student-profile", "课时余额", "待处理：", "学生资料", "老师备注", "常用上课习惯", "管理", "移除学生", "编辑资料", "添加课时包"]) {
  assert(studentDetail.includes(required), `prototype student detail missing business action: ${required}`);
}
for (const forbidden of ["<input", "<textarea", "<select", "保存", "添加 20 课时包"]) {
  assert(!studentDetail.includes(forbidden), `prototype student detail default view must not expose editable control/action: ${forbidden}`);
}
const summaryStart = studentDetail.indexOf('student-summary');
const summaryEnd = studentDetail.indexOf('student-profile', summaryStart);
const studentSummary = studentDetail.slice(summaryStart, summaryEnd);
assert(!studentSummary.includes("常用上课习惯"), "prototype student summary must not repeat profile fields");
assert(!html.includes("管理动作"), "prototype must use 管理 instead of 管理动作");

const studentEditStart = html.indexOf("function openStudentEdit");
const studentEditEnd = html.indexOf("function openStudentPackageEntry", studentEditStart);
const studentEdit = html.slice(studentEditStart, studentEditEnd);
for (const required of ["编辑资料", "老师备注名", "常用上课习惯", "<input", "<textarea", "保存"]) {
  assert(studentEdit.includes(required), `prototype student edit view missing editable field/action: ${required}`);
}

const packageEntryStart = html.indexOf("function openStudentPackageEntry");
const packageEntryEnd = html.indexOf("function render()", packageEntryStart);
const packageEntry = html.slice(packageEntryStart, packageEntryEnd);
for (const required of ["课时包入账", "备注", "<textarea", "添加 20 课时包"]) {
  assert(packageEntry.includes(required), `prototype package entry view missing field/action: ${required}`);
}

const rulesViewStart = html.indexOf("function rulesView()");
const rulesViewEnd = html.indexOf("function openRuleEditor()", rulesViewStart);
const rulesView = html.slice(rulesViewStart, rulesViewEnd);
for (const required of ["课时计算规则", "整点基础", "向下取整", "超出阈值", "按实际分钟折算", "当前阈值", "仅未来新签退记录", "修改规则"]) {
  assert(rulesView.includes(required), `prototype rules tab missing summary/entry: ${required}`);
}
for (const forbidden of ["<input", "<textarea", "<select", "保存规则"]) {
  assert(!rulesView.includes(forbidden), `prototype rules tab overview must not directly expose editable control/action: ${forbidden}`);
}

const ruleEditorStart = html.indexOf("function openRuleEditor()");
const ruleEditorEnd = html.indexOf("function renderRulePreview()", ruleEditorStart);
const ruleEditor = html.slice(ruleEditorStart, ruleEditorEnd);
for (const required of ["编辑课时规则", "ruleThreshold", "min=\"0\"", "max=\"59\"", "规则试算", "保存规则"]) {
  assert(ruleEditor.includes(required), `prototype rule editor missing field/action: ${required}`);
}
assert(html.includes("function calculateLessonHours(durationMinutes"), "prototype missing lesson-hour calculation function");
assert(html.includes("remainderMinutes <= thresholdMinutes"), "prototype rule must round down when remainder equals threshold");
assert(html.includes("return [250, 251].map"), "prototype rule preview must cover 4小时10分和4小时11分阈值边界");

assert(html.includes("待办列表") && html.includes("待办详情"), "prototype must include list and detail concepts");
assert(!html.includes("排课 / 学生管理 / 课时流水 / 课堂管理"), "prototype must not show old four-grid shortcut copy");
assert(!/[�]/.test(html), "prototype contains replacement-character mojibake");
assert(!html.includes("??"), "prototype contains question-mark mojibake");

console.log("Teacher app prototype structure passed");
