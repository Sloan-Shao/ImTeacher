const fs = require("node:fs");
const path = require("node:path");

const file = path.resolve(__dirname, "../../prototypes/teacher-app.html");
const html = fs.readFileSync(file, "utf8");
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

assert(html.includes('<meta charset="utf-8">'), "prototype must declare utf-8");
for (const text of ["课时管家", "教师端原型", "首页", "待办", "记录", "学生", "课堂邀请码", "为学生添加课时包"]) {
  assert(html.includes(text), `prototype missing Chinese text: ${text}`);
}
for (const tab of ["home", "todos", "records", "students"]) {
  assert(html.includes(`id: '${tab}'`) || html.includes(`setTab('${tab}')`), `prototype missing tab route: ${tab}`);
}
for (const interaction of ["onclick=\"setTab('todos')\"", "openTodoList", "openTodoDetail", "askResolve", "showModal", "showToast"]) {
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
assert(html.includes("待办列表") && html.includes("待办详情"), "prototype must include list and detail concepts");
assert(!html.includes("排课 / 学生管理 / 课时流水 / 课堂管理"), "prototype must not show old four-grid shortcut copy");
assert(!/[�]/.test(html), "prototype contains replacement-character mojibake");
assert(!html.includes("??"), "prototype contains question-mark mojibake");

console.log("Teacher app prototype structure passed");
