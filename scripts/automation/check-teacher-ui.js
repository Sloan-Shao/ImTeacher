const automator = require("miniprogram-automator");
const path = require("node:path");
const fs = require("node:fs/promises");
const { spawnSync } = require("node:child_process");

const CLI_PATH = process.env.WECHAT_DEVTOOLS_CLI ||
  path.resolve(__dirname, "wechat-devtools-cli.ps1");
const PROJECT_PATH = process.env.MINIPROGRAM_PROJECT_PATH || path.resolve(__dirname, "../..");
const AUTO_PORT = Number(process.env.WECHAT_AUTO_PORT || 9420);
const OUTPUT_DIR = path.resolve(PROJECT_PATH, "scripts/automation/output");

const PAGES = [
  {
    id: "teacher-dashboard",
    path: "/pages/dashboard/dashboard",
    mustHave: [".js-teacher-dashboard"],
    mustNotHave: [".js-student-dashboard"],
    forbiddenText: ["开始上课", "申请补签", "预约课程"]
  },
  {
    id: "teacher-session",
    path: "/pages/session/session",
    mustHave: [".js-teacher-session"],
    mustNotHave: [".js-student-session"],
    forbiddenText: ["签到开始上课", "下课并提交确认", "忘记签到，去补签"]
  },
  {
    id: "teacher-profile",
    path: "/pages/profile/profile",
    mustHave: [".js-teacher-profile", ".js-teacher-add-package"],
    mustNotHave: [".js-student-profile"],
    forbiddenText: ["申请加入课堂", "提交 20 课时包入账申请"]
  },
  {
    id: "teacher-appointments",
    path: "/pages/appointments/appointments",
    mustHave: [".js-teacher-appointments"],
    mustNotHave: [".js-student-appointments"],
    forbiddenText: ["提交预约申请", "选择可预约时段"]
  }
];

function runCli(args, timeout) {
  return spawnSync(
    "powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", CLI_PATH, ...args],
    { encoding: "utf8", timeout }
  );
}

function detectHttpPort() {
  if (process.env.WECHAT_DEVTOOLS_PORT) {
    return Number(process.env.WECHAT_DEVTOOLS_PORT);
  }
  try {
    const result = runCli(["auto", "--project", PROJECT_PATH, "--port", "9999"], 8000);
    const output = `${result.stdout || ""}${result.stderr || ""}`;
    const match = output.match(/started on http:\/\/127\.0\.0\.1:(\d+)/);
    if (match) return Number(match[1]);
  } catch (_) {}
  return null;
}

function enableAutomation(httpPort) {
  const args = ["auto", "--project", PROJECT_PATH, "--auto-port", String(AUTO_PORT)];
  if (httpPort) args.push("--port", String(httpPort));
  const result = runCli(args, 20000);
  return {
    success: result.status === 0,
    output: `${result.stdout || ""}${result.stderr || ""}${result.error ? `\n${result.error.message}` : ""}`
  };
}

async function assertSelector(page, selector, pageId) {
  const element = await page.$(selector);
  if (!element) {
    throw new Error(`${pageId}: missing selector ${selector}`);
  }
}

async function assertNoSelector(page, selector, pageId) {
  const element = await page.$(selector);
  if (element) {
    throw new Error(`${pageId}: unexpected selector ${selector}`);
  }
}

async function assertForbiddenTextAbsent(page, textList, pageId) {
  const texts = await page.$$("text");
  const buttonTexts = await page.$$("button");
  const values = [];
  for (const element of [...texts, ...buttonTexts]) {
    const text = await element.text().catch(() => "");
    if (text) values.push(text);
  }
  const joined = values.join("\n");
  const found = textList.filter((text) => joined.includes(text));
  if (found.length) {
    throw new Error(`${pageId}: forbidden teacher UI text found: ${found.join(", ")}`);
  }
}

async function main() {
  let miniProgram;
  const consoleEvents = [];
  const exceptionEvents = [];

  try {
    await fs.mkdir(OUTPUT_DIR, { recursive: true });

    const httpPort = detectHttpPort();
    console.log(httpPort ? `Detected DevTools HTTP port: ${httpPort}` : "No HTTP port detected; CLI will manage DevTools");
    const { success, output } = enableAutomation(httpPort);
    if (!success) {
      throw new Error(`CLI auto failed:\n${output}`);
    }
    console.log(`Automation port ready: ${AUTO_PORT}`);

    miniProgram = await automator.connect({
      wsEndpoint: `ws://127.0.0.1:${AUTO_PORT}`
    });
    console.log("Connected to DevTools automation");

    miniProgram.on("console", (payload) => consoleEvents.push(payload));
    miniProgram.on("exception", (payload) => exceptionEvents.push(payload));

    for (const item of PAGES) {
      console.log(`Checking ${item.id}: ${item.path}`);
      const page = await miniProgram.reLaunch(item.path);
      await page.waitFor(item.mustHave[0], { timeout: 10000 });
      await page.waitFor(200);

      for (const selector of item.mustHave) {
        await assertSelector(page, selector, item.id);
      }
      for (const selector of item.mustNotHave) {
        await assertNoSelector(page, selector, item.id);
      }
      await assertForbiddenTextAbsent(page, item.forbiddenText, item.id);

      await miniProgram.screenshot({
        path: path.join(OUTPUT_DIR, `${item.id}.png`)
      });
      console.log(`OK ${item.id}`);
    }

    const consoleErrors = consoleEvents.filter((event) => event && event.type === "error");
    if (consoleErrors.length) {
      throw new Error(`console errors detected:\n${JSON.stringify(consoleErrors, null, 2)}`);
    }
    if (exceptionEvents.length) {
      throw new Error(`exceptions detected:\n${JSON.stringify(exceptionEvents, null, 2)}`);
    }

    console.log(`Teacher UI automation passed. Screenshots: ${OUTPUT_DIR}`);
  } finally {
    if (miniProgram) {
      await miniProgram.close().catch(() => {});
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
