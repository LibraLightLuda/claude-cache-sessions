import { randomUUID } from "node:crypto";
import { mkdir, readFile, rmdir, unlink, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative } from "node:path";
import * as vscode from "vscode";

const choices = [
  { label: "1 hour", ttl: "1h", profile: "Claude 1h" },
  { label: "5 minutes", ttl: "5m", profile: "Claude 5m" },
] as const;
const workspaceDirectory = "graphical-workspaces";
const cacheKey = "CLAUDE_CODE_PROMPT_CACHE_TTL";
let lastProject: vscode.Uri | undefined;

function rememberProject(editor: vscode.TextEditor | undefined): void {
  const project = editor && vscode.workspace.getWorkspaceFolder(editor.document.uri);
  if (project) lastProject = project.uri;
}

async function parentFolders() {
  const folders = [...(vscode.workspace.workspaceFolders ?? [])];
  if (!folders.length) {
    const file = vscode.window.activeTextEditor?.document.uri;
    const selected = await vscode.window.showOpenDialog({
      title: "Choose a project folder for Claude Code",
      defaultUri: file?.scheme === "file" ? vscode.Uri.file(dirname(file.fsPath)) : undefined,
      canSelectFiles: false,
      canSelectFolders: true,
      canSelectMany: false,
    });
    return selected?.map(uri => ({ name: basename(uri.fsPath) || uri.fsPath, uri })) ?? [];
  }

  // Claude starts in the first root. Keep the other roots in their original order.
  rememberProject(vscode.window.activeTextEditor);
  const index = folders.findIndex(folder => folder.uri.toString() === lastProject?.toString());
  if (index > 0) folders.unshift(...folders.splice(index, 1));
  return folders;
}

// VS Code resolves untitled:<id> to <user data>/Workspaces/<id>/workspace.json.
// Only the project folders participate in Workspace Trust for untitled workspaces.
function untitledDirectory(context: vscode.ExtensionContext, id: string): string {
  const profile = dirname(dirname(context.globalStorageUri.fsPath));
  const user = basename(dirname(profile)) === "profiles" ? dirname(dirname(profile)) : profile;
  if (basename(user) !== "User") throw new Error("Unsupported VS Code user data layout");
  return join(dirname(user), "Workspaces", id);
}

function configuredEnvironment(): Record<string, string> {
  const variables = vscode.workspace.getConfiguration("claudeCode")
    .get<Array<{ name: string; value: string }>>("environmentVariables", []);
  return Object.fromEntries(variables.map(item => [
    process.platform === "win32" ? item.name.toUpperCase() : item.name, item.value,
  ]));
}

async function showSetup(message: string): Promise<void> {
  const action = await vscode.window.showWarningMessage(message, "Setup Guide");
  if (action === "Setup Guide") {
    await vscode.env.openExternal(vscode.Uri.parse(
      "https://github.com/LibraLightLuda/claude-cache-sessions#그래픽-창에서-ttl-선택",
    ));
  }
}

async function openCacheWorkspace(context: vscode.ExtensionContext, ttl?: string): Promise<void> {
  if (!vscode.workspace.isTrusted) return;
  if (vscode.env.remoteName) {
    void vscode.window.showInformationMessage("Graphical cache profiles are available in local desktop VS Code.");
    return;
  }

  const choice = ttl === undefined
    ? await vscode.window.showQuickPick(choices, { placeHolder: "Choose the cache duration for the new Claude Code window" })
    : choices.find(option => option.ttl === ttl);
  if (!choice) return;

  const commands = await vscode.commands.getCommands();
  const hasProfile = commands.includes(`workbench.action.openProfile.${choice.profile}`);
  const configured = configuredEnvironment()[cacheKey];
  if (!hasProfile && choice.ttl === "5m" && configured !== undefined && configured !== choice.ttl) {
    await showSetup("Claude Code has a different explicit TTL. Create a 'Claude 5m' profile to keep your current settings.");
    return;
  }
  if (!hasProfile && choice.ttl === "1h") {
    await showSetup(`Create the '${choice.profile}' VS Code profile with both Claude Code and Claude Cache Sessions enabled.`);
    return;
  }

  const projects = await parentFolders();
  const target = projects[0];
  if (!target) return;
  if (target.uri.scheme !== "file") {
    void vscode.window.showInformationMessage("Open a local project folder to start a Claude Code cache session.");
    return;
  }
  const folders = projects.map(({ name, uri }) => uri.scheme === "file"
    ? { name, path: uri.fsPath }
    : { name, uri: uri.toString() });
  const id = `claude-cache-${choice.ttl}-${randomUUID()}`;
  const folder = untitledDirectory(context, id);
  const workspace = join(folder, "workspace.json");
  await mkdir(dirname(folder), { recursive: true });
  await mkdir(folder);
  try {
    const settings = {
      "window.title": `\${dirty}\${activeEditorShort}\${separator}${target.name} [${choice.ttl}]\${separator}\${appName}`,
      "workbench.startupEditor": "none",
    };
    await writeFile(workspace, JSON.stringify({ folders, settings, transient: true }));
    await writeFile(`${workspace}.pending`, target.uri.fsPath);
    await vscode.commands.executeCommand("vscode.openFolder", vscode.Uri.from({ scheme: "untitled", path: id }), {
      forceNewWindow: true,
      forceProfile: hasProfile ? choice.profile : undefined,
      noRecentEntry: true,
    });
  } catch (error) {
    await Promise.allSettled([unlink(workspace), unlink(`${workspace}.pending`)]);
    await rmdir(folder).catch(() => undefined);
    throw error;
  }
}

function cacheWorkspace(context: vscode.ExtensionContext) {
  const workspace = vscode.workspace.workspaceFile;
  if (!workspace || vscode.env.remoteName || !vscode.workspace.isTrusted) return;
  if (workspace.scheme === "untitled") {
    const ttl = /^claude-cache-(1h|5m)-[a-f0-9-]{36}$/.exec(workspace.path)?.[1];
    if (!ttl) return;
    return { ttl, file: join(untitledDirectory(context, workspace.path), "workspace.json"), ownWorkspace: true };
  }

  // Keep previously generated file-based workspaces working on reload.
  if (workspace.scheme !== "file") return;
  const folder = dirname(workspace.fsPath);
  const extensionFolder = dirname(folder);
  const ttl = /^Claude (1h|5m)-[a-f0-9-]{36}\.code-workspace$/.exec(basename(workspace.fsPath))?.[1];
  if (!ttl || basename(folder) !== workspaceDirectory || basename(extensionFolder) !== context.extension.id ||
      basename(dirname(extensionFolder)) !== "globalStorage") return;
  const ownWorkspace = relative(join(context.globalStorageUri.fsPath, workspaceDirectory), folder) === "";
  return { ttl, file: workspace.fsPath, ownWorkspace };
}

async function resumeLaunch(context: vscode.ExtensionContext, openClaudeWindow: (inCurrentWindow: boolean) => Promise<boolean>): Promise<void> {
  const workspace = cacheWorkspace(context);
  if (!workspace) return;
  const { ttl, file, ownWorkspace } = workspace;

  // Restore the cache setting before opening Claude in this window.
  const environment = configuredEnvironment();
  if (ownWorkspace && ttl === "5m" && environment[cacheKey] === undefined) {
    // Claude copies this new window's extension host environment at launch.
    process.env[cacheKey] = ttl;
  }

  let expectedFolder: string | undefined;
  try {
    expectedFolder = await readFile(`${file}.pending`, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  const actualFolder = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
  if (expectedFolder && (!actualFolder || relative(expectedFolder, actualFolder) !== "")) {
    void vscode.window.showErrorMessage(`Claude Code could not open the selected project folder: ${expectedFolder}`);
    return;
  }

  const version = vscode.extensions.getExtension("anthropic.claude-code")?.packageJSON.version;
  if (version) {
    const [major, minor, patch] = version.split(".").map(Number);
    if (major < 2 || (major === 2 && (minor < 1 || (minor === 1 && patch < 242)))) {
      void vscode.window.showErrorMessage("Update Anthropic Claude Code to v2.1.242 or later to select a cache duration.");
      return;
    }
  }
  const effective = environment[cacheKey] ?? (ownWorkspace && ttl === "5m" ? process.env[cacheKey] : undefined);
  if (effective !== ttl) {
    await showSetup(`Set CLAUDE_CODE_PROMPT_CACHE_TTL=${ttl} in the 'Claude ${ttl}' profile before opening its cache session.`);
    return;
  }
  if (ttl === "1h" && (environment.FORCE_PROMPT_CACHING_5M ?? process.env.FORCE_PROMPT_CACHING_5M) === "1") {
    await showSetup("Claude Code forces a five-minute cache while FORCE_PROMPT_CACHING_5M is set. Remove that override to start a 1-hour session.");
    return;
  }
  // A restored conversation can already be present when VS Code starts.
  const existingChat = vscode.window.tabGroups.all.some(group =>
    group.tabs.some(tab => tab.input instanceof vscode.TabInputWebview &&
      tab.input.viewType.includes("claudeVSCodePanel")));
  if (!existingChat && !await openClaudeWindow(true)) return;
  // Keep the launch request if Claude could not be opened, so reload can retry.
  if (expectedFolder !== undefined) {
    await unlink(`${file}.pending`).catch(error => {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    });
  }
}

function reportLaunchError(error: unknown): void {
  console.warn("Could not open a graphical Claude cache session:", error);
  void vscode.window.showErrorMessage("Could not open the Claude Code cache window. Check the profile and try again.");
}

export function registerGraphicalCache(context: vscode.ExtensionContext, openClaudeWindow: (inCurrentWindow: boolean) => Promise<boolean>): void {
  rememberProject(vscode.window.activeTextEditor);
  context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(rememberProject));
  context.subscriptions.push(vscode.commands.registerCommand("claudeCacheSessions.openCacheWindow", (ttl?: string) =>
    openCacheWorkspace(context, ttl).catch(reportLaunchError)));
  void resumeLaunch(context, openClaudeWindow).catch(reportLaunchError);
}
