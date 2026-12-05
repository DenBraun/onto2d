import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import ts from "typescript";

const execFileAsync = promisify(execFile);

const REPOSITORY_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const IGNORED_DIRECTORIES = new Set([".git", "coverage", "dist", "node_modules", "runs"]);

async function collectFiles(directory, predicate) {
  const result = [];
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isDirectory() && IGNORED_DIRECTORIES.has(entry.name)) continue;
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await collectFiles(absolutePath, predicate));
    if (entry.isFile() && predicate(absolutePath)) result.push(absolutePath);
  }

  return result;
}

// The files of the repository: tracked and new ones, without what git ignores
// (local research caches, articles). Outside a git checkout, every file.
async function repositoryFiles() {
  try {
    const { stdout } = await execFileAsync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: REPOSITORY_ROOT, maxBuffer: 64 * 1024 * 1024 });
    return stdout.split("\0").filter(Boolean).map((file) => path.join(REPOSITORY_ROOT, file)).filter((file) => existsSync(file));
  } catch {
    return collectFiles(REPOSITORY_ROOT, () => true);
  }
}

// Runs `node --check` on the files, several at a time.
async function syntaxFailures(files) {
  const failures = [];
  let next = 0;
  async function work() {
    while (next < files.length) {
      const file = files[next++];
      try {
        await execFileAsync(process.execPath, ["--check", file], { cwd: REPOSITORY_ROOT });
      } catch (error) {
        failures.push(`${path.relative(REPOSITORY_ROOT, file)}\n${error.stderr || error.stdout || error.message}`);
      }
    }
  }
  await Promise.all(Array.from({ length: availableParallelism() }, work));
  return failures.sort();
}

function isImportMetaUrl(node, sourceFile) {
  return node.getText(sourceFile) === "import.meta.url";
}

function isFileUrlExpression(node, fileUrlNames, sourceFile) {
  if (!node) return false;
  if (ts.isIdentifier(node)) return fileUrlNames.has(node.text);
  if (isImportMetaUrl(node, sourceFile)) return true;
  if (
    ts.isCallExpression(node)
    && ts.isIdentifier(node.expression)
    && node.expression.text === "pathToFileURL"
  ) {
    return true;
  }
  return ts.isNewExpression(node)
    && ts.isIdentifier(node.expression)
    && node.expression.text === "URL"
    && (node.arguments ?? []).some((argument) =>
      isFileUrlExpression(argument, fileUrlNames, sourceFile)
    );
}

export function findUnsafeFileUrlPathnames(source, fileName = "source.js") {
  const sourceFile = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.JS
  );
  const isNodeModule = sourceFile.statements.some((statement) =>
    ts.isImportDeclaration(statement)
    && ts.isStringLiteral(statement.moduleSpecifier)
    && statement.moduleSpecifier.text.startsWith("node:")
  );
  if (!isNodeModule) return [];

  const declarations = [];
  const fileUrlNames = new Set();

  function collectDeclarations(node) {
    if (
      ts.isVariableDeclaration(node)
      && ts.isIdentifier(node.name)
      && node.initializer
    ) {
      declarations.push(node);
    }
    ts.forEachChild(node, collectDeclarations);
  }
  collectDeclarations(sourceFile);

  let changed = true;
  while (changed) {
    changed = false;
    for (const declaration of declarations) {
      if (
        !fileUrlNames.has(declaration.name.text)
        && isFileUrlExpression(declaration.initializer, fileUrlNames, sourceFile)
      ) {
        fileUrlNames.add(declaration.name.text);
        changed = true;
      }
    }
  }

  const findings = [];
  function visit(node) {
    if (
      ts.isPropertyAccessExpression(node)
      && node.name.text === "pathname"
      && isFileUrlExpression(node.expression, fileUrlNames, sourceFile)
    ) {
      const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
      findings.push({ line: line + 1, column: character + 1 });
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return findings;
}

export async function run() {
  const files = await repositoryFiles();
  const sourceFiles = files.filter((file) => /\.(?:cjs|js|mjs)$/.test(file)).sort();
  const jsonFiles = files.filter((file) => file.endsWith(".json")).sort();
  const failures = await syntaxFailures(sourceFiles);

  for (const file of sourceFiles) {
    const source = await readFile(file, "utf8");
    for (const finding of findUnsafeFileUrlPathnames(source, file)) {
      failures.push(
        `${path.relative(REPOSITORY_ROOT, file)}:${finding.line}:${finding.column}\n`
        + "Do not read pathname from a local file URL; use fileURLToPath() for filesystem paths."
      );
    }
  }

  for (const file of jsonFiles) {
    try {
      JSON.parse(await readFile(file, "utf8"));
    } catch (error) {
      failures.push(`${path.relative(REPOSITORY_ROOT, file)}\n${error.message}`);
    }
  }

  if (failures.length > 0) {
    throw new Error(`Source validation failed:\n\n${failures.join("\n\n")}`);
  }

  console.log(`Source check passed: ${sourceFiles.length} JavaScript files and ${jsonFiles.length} JSON files.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
