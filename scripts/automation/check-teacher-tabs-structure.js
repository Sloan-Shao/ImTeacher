const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const exists = (file) => fs.existsSync(path.join(root, file));
const fail = (message) => { throw new Error(message); };
const assert = (condition, message) => { if (!condition) fail(message); };

const app = JSON.parse(read("app.json"));
const tabList = app.tabBar && app.tabBar.list;
assert(Array.isArray(tabList), "app.json must define tabBar.list");
assert(tabList.length === 4, "teacher information architecture keeps four tabs");
assert(JSON.stringify(tabList.map((item) => item.pagePath)) === JSON.stringify([
  "pages/dashboard/dashboard",
  "pages/todos/todos",
  "pages/history/history",
  "pages/students/students"
]), "tabs must route to dashboard/todos/history/students");
assert(JSON.stringify(tabList.map((item) => item.text)) === JSON.stringify([
  "首页",
  "待办",
  "记录",
  "学生"
]), "tabs must be labeled 首页/待办/记录/学生");

for (const pagePath of [
  "pages/todo-list/todo-list",
  "pages/todo-detail/todo-detail"
]) {
  assert(app.pages.includes(pagePath), `app.json must include ${pagePath}`);
}

const dashboardWxml = read("pages/dashboard/dashboard.wxml");
const dashboardJs = read("pages/dashboard/dashboard.js");
const dashboardWxss = read("pages/dashboard/dashboard.wxss");
assert(dashboardWxml.includes("js-teacher-dashboard"), "teacher dashboard marker must remain");
assert(dashboardWxml.includes("teacher-hero"), "teacher dashboard must use the prototype workbench hero");
assert(dashboardWxml.includes("js-teacher-home-metrics"), "teacher dashboard must identify the overview metrics");
assert(dashboardWxml.includes("js-teacher-todos-entry"), "teacher dashboard must keep only a todo entry");
assert(dashboardWxml.includes("nextAppointment.studentName"), "teacher dashboard must show the next-course student");
assert(dashboardJs.includes("studentName:"), "teacher dashboard must derive the next-course student");
assert(dashboardWxss.includes("linear-gradient"), "teacher dashboard must style the workbench hero with the prototype gradient");
for (const forbidden of ["js-go-appointments", "js-go-students", "js-go-history", "js-go-profile"]) {
  assert(!dashboardWxml.includes(forbidden), `teacher dashboard must not expose duplicated shortcut ${forbidden}`);
}
assert(dashboardJs.includes("wx.switchTab({ url: \"/pages/todos/todos\" })"), "dashboard todo entry must switch to todos tab");

const todosWxml = read("pages/todos/todos.wxml");
const todosJs = read("pages/todos/todos.js");
assert(todosWxml.includes("js-teacher-todos"), "todos tab must remain teacher todo overview");
assert(todosWxml.includes("js-todo-overview"), "todos tab must include overview marker");
for (const marker of [
  "js-todo-entry-appointments",
  "js-todo-entry-sessions",
  "js-todo-entry-makeups",
  "js-todo-entry-joins",
  "js-todo-entry-packages",
  "js-todo-schedule"
]) {
  assert(todosWxml.includes(marker), `todos overview must include ${marker}`);
}
for (const forbidden of [
  "confirmAppointment", "rejectAppointment", "confirmSession", "rejectSession",
  "approveMakeup", "rejectMakeup", "approveJoin", "rejectJoin",
  "approvePackage", "rejectPackage", "work-item", "pendingAppointments", "pendingSessions",
  "pendingMakeups", "pendingJoinRequests", "pendingPackageRequests"
]) {
  assert(!todosWxml.includes(forbidden), `todos overview WXML must not contain concrete handling/list token ${forbidden}`);
  assert(!todosJs.includes(forbidden), `todos overview JS must not contain concrete handling/list token ${forbidden}`);
}
assert(todosJs.includes("openTodoList"), "todos overview must navigate to categorized todo list");
assert(todosJs.includes("/pages/todo-list/todo-list?type="), "todos overview must pass type to list page");

for (const file of [
  "pages/todo-list/todo-list.js",
  "pages/todo-list/todo-list.wxml",
  "pages/todo-list/todo-list.json",
  "pages/todo-detail/todo-detail.js",
  "pages/todo-detail/todo-detail.wxml",
  "pages/todo-detail/todo-detail.json"
]) {
  assert(exists(file), `${file} must exist`);
}
const listWxml = read("pages/todo-list/todo-list.wxml");
const listJs = read("pages/todo-list/todo-list.js");
assert(listWxml.includes("js-todo-list"), "todo list page must include list marker");
assert(listWxml.includes("openTodoDetail"), "todo list items must navigate to detail");
assert(listJs.includes("/pages/todo-detail/todo-detail?type="), "todo list must navigate to detail with type/id");
assert(!listWxml.includes("confirmSession") && !listWxml.includes("approvePackage"), "todo list must not handle concrete approvals");

const detailWxml = read("pages/todo-detail/todo-detail.wxml");
const detailJs = read("pages/todo-detail/todo-detail.js");
assert(detailWxml.includes("js-todo-detail"), "todo detail page must include detail marker");
for (const handler of ["confirmAppointment", "rejectAppointment", "confirmSession", "rejectSession", "approveMakeup", "rejectMakeup", "approveJoin", "rejectJoin", "approvePackage", "rejectPackage"]) {
  assert(detailJs.includes(handler), `todo detail must own handler ${handler}`);
}

const historyWxml = read("pages/history/history.wxml");
assert(!historyWxml.includes("confirmSession"), "history page must not confirm deductions");
assert(!historyWxml.includes("rejectSession"), "history page must not reject deductions");

const studentsWxml = read("pages/students/students.wxml");
assert(studentsWxml.includes("js-teacher-students"), "students tab must be the teacher student workspace");
assert(studentsWxml.includes("js-classroom-invite"), "students tab must include classroom invite relationship management");
assert(studentsWxml.includes("js-teacher-add-package"), "students tab must include teacher package add workflow");

const agents = read("AGENTS.md");
for (const text of ["详细 debug 日志", "系统代理", "待办 tab = 统计与入口", "分类列表 = 待办集合", "详情页 = 处理动作"]) {
  assert(agents.includes(text), `AGENTS.md must include ${text}`);
}

console.log("Teacher tab structure assertions passed");
