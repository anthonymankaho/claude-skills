#!/usr/bin/env node
// Installs the bundled Claude skills into a skills directory.
// Zero dependencies, Node 18+, works in cmd.exe, PowerShell and POSIX shells.

import { cp, mkdir, readdir, readFile, rm, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PACKAGE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS_ROOT = join(PACKAGE_ROOT, "skills");

function parseArgs(argv) {
  const options = { names: [], all: false, list: false, help: false, force: false, dryRun: false, dir: null, project: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "list" || arg === "--list" || arg === "-l") options.list = true;
    else if (arg === "install" || arg === "add") continue;
    else if (arg === "--all" || arg === "-a") options.all = true;
    else if (arg === "--force" || arg === "-f") options.force = true;
    else if (arg === "--dry-run" || arg === "-n") options.dryRun = true;
    else if (arg === "--project" || arg === "-p") options.project = true;
    else if (arg === "--help" || arg === "-h") options.help = true;
    else if (arg === "--dir" || arg === "-d") options.dir = argv[++i];
    else if (arg.startsWith("--dir=")) options.dir = arg.slice("--dir=".length);
    else if (arg.startsWith("-")) throw new Error(`Unknown option: ${arg}`);
    else options.names.push(arg);
  }
  return options;
}

function targetDirectory(options) {
  if (options.dir) return resolve(options.dir);
  if (options.project) return resolve(process.cwd(), ".claude", "skills");
  return join(homedir(), ".claude", "skills");
}

async function readSkillMeta(name) {
  const text = await readFile(join(SKILLS_ROOT, name, "SKILL.md"), "utf8");
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const described = frontmatter?.[1].match(/^description:[ \t]*(.*(?:\r?\n[ \t]+.*)*)/m);
  const description = (described?.[1] ?? "").replace(/\s+/g, " ").trim();
  return { name, description };
}

async function listSkills() {
  const entries = await readdir(SKILLS_ROOT, { withFileTypes: true });
  const names = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  return Promise.all(names.map(readSkillMeta));
}

function firstSentence(description, limit = 96) {
  const sentence = description.split(/(?<=[.。])\s/)[0] ?? description;
  return sentence.length > limit ? `${sentence.slice(0, limit - 1)}…` : sentence;
}

function printHelp(skills) {
  const name = "claude-skills";
  console.log(`
${name} — install these Claude skills into your own Claude setup
${name} — 將這些 Claude 技能安裝到你自己的 Claude

Usage / 用法
  npx ${name} list                       show every skill in this pack
  npx ${name} install <name> [<name>…]   install the named skills
  npx ${name} install --all              install all of them

Options / 選項
  --project, -p      install into ./.claude/skills (this project only)
  --dir <path>, -d   install into another directory
  --force, -f        overwrite a skill that is already installed
  --dry-run, -n      say what would happen, change nothing
  --help, -h         this message

Default target / 預設安裝位置
  ${join(homedir(), ".claude", "skills")}

Skills in this pack / 本套件的技能 (${skills.length})
${skills.map((skill) => `  ${skill.name}`).join("\n")}
`.trimStart());
}

async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`${error.message}\nRun with --help for usage. / 請用 --help 查看用法。`);
    process.exitCode = 1;
    return;
  }

  const skills = await listSkills();

  if (options.help || (!options.list && !options.all && options.names.length === 0)) {
    printHelp(skills);
    return;
  }

  if (options.list) {
    console.log(`\n${skills.length} skills in this pack / 本套件共 ${skills.length} 個技能\n`);
    const width = Math.max(...skills.map((skill) => skill.name.length));
    for (const skill of skills) {
      console.log(`  ${skill.name.padEnd(width)}  ${firstSentence(skill.description)}`);
    }
    console.log(`\nInstall one with:  npx claude-skills install <name>\n安裝方法：npx claude-skills install <name>\n`);
    return;
  }

  const known = new Set(skills.map((skill) => skill.name));
  const wanted = options.all ? skills.map((skill) => skill.name) : options.names;
  const unknown = wanted.filter((name) => !known.has(name));
  if (unknown.length > 0) {
    console.error(`Not in this pack / 本套件沒有: ${unknown.join(", ")}`);
    console.error(`Run "npx claude-skills list" to see the names. / 請執行 "npx claude-skills list" 查看名稱。`);
    process.exitCode = 1;
    return;
  }

  const target = targetDirectory(options);
  if (!options.dryRun) await mkdir(target, { recursive: true });
  console.log(`\nTarget / 安裝位置: ${target}`);

  let installed = 0;
  let skipped = 0;
  for (const name of wanted) {
    const destination = join(target, name);
    const exists = existsSync(destination);
    if (exists && !options.force) {
      console.log(`  skipped  ${name}  (already installed; --force to overwrite / 已存在，用 --force 覆寫)`);
      skipped += 1;
      continue;
    }
    if (options.dryRun) {
      console.log(`  would ${exists ? "overwrite" : "install"}  ${name}`);
      installed += 1;
      continue;
    }
    if (exists) {
      const current = await stat(destination);
      if (!current.isDirectory()) {
        console.error(`  failed   ${name}  (a file of that name is in the way / 同名檔案阻擋)`);
        process.exitCode = 1;
        continue;
      }
      await rm(destination, { recursive: true, force: true });
    }
    await cp(join(SKILLS_ROOT, name), destination, { recursive: true });
    console.log(`  ${exists ? "updated " : "installed"}  ${name}`);
    installed += 1;
  }

  const verb = options.dryRun ? "would install" : "installed";
  const verbZh = options.dryRun ? "個會安裝" : "個已安裝";
  console.log(`\n${installed} ${verb} · ${skipped} skipped / ${installed} ${verbZh} · ${skipped} 個略過`);
  if (installed > 0 && !options.dryRun) {
    console.log(`Restart Claude Code, or start a new conversation, to pick them up.`);
    console.log(`請重新啟動 Claude Code 或開新對話，技能才會載入。\n`);
  }
}

main().catch((error) => {
  console.error(error?.stack ?? String(error));
  process.exitCode = 1;
});
