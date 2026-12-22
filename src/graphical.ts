import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative } from "node:path";
import * as vscode from "vscode";

const choices = [
  { label: "1 hour", ttl: "1h", profile: "Claude 1h" },
  { label: "5 minutes", ttl: "5m", profile: "Claude 5m" },
] as const;
const workspaceDirectory = "graphical-workspaces";
const cacheKey = "CLAUDE_CODE_PROMPT_CACHE_TTL";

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

  const folder = join(context.globalStorageUri.fsPath, workspaceDirectory);
  const workspace = join(folder, `Claude ${choice.ttl}-${randomUUID()}.code-workspace`);
  const folders = (vscode.workspace.workspaceFolders ?? []).map(item => ({ name: item.name, path: item.uri.fsPath }));

  await mkdir(folder, { recursive: true });
  await writeFile(workspace, JSON.stringify({ folders }));
  await writeFile(`${workspace}.pending`, "");
  await vscode.commands.executeCommand("vscode.openFolder", vscode.Uri.file(workspace), {
    forceNewWindow: true,
    forceProfile: hasProfile ? choice.profile : undefined,
    noRecentEntry: true,
  });
}

async function resumeLaunch(context: vscode.ExtensionContext, openClaudeWindow: () => Promise<void>): Promise<void> {
  const workspace = vscode.workspace.workspaceFile;
  if (workspace?.scheme !== "file" || vscode.env.remoteName) return;

  const folder = dirname(workspace.fsPath);
  const extensionFolder = dirname(folder);
  const ttl = /^Claude (1h|5m)-[a-f0-9-]{36}\.code-workspace$/.exec(basename(workspace.fsPath))?.[1];
  if (!ttl || basename(folder) !== workspaceDirectory || basename(extensionFolder) !== context.extension.id ||
      basename(dirname(extensionFolder)) !== "globalStorage") return;

  // Reapply on reload of our own generated workspace, but open the chat only once.
  const environment = configuredEnvironment();
  const ownWorkspace = relative(join(context.globalStorageUri.fsPath, workspaceDirectory), folder) === "";
  if (ownWorkspace && ttl === "5m" && environment[cacheKey] === undefined) {
    // Claude copies this new window's extension host environment at launch.
    process.env[cacheKey] = ttl;
  }

  try {
    await unlink(`${workspace.fsPath}.pending`);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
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
  await openClaudeWindow();
}

function reportLaunchError(error: unknown): void {
  console.warn("Could not open a graphical Claude cache session:", error);
  void vscode.window.showErrorMessage("Could not open the Claude Code cache window. Check the profile and try again.");
}

export function registerGraphicalCache(context: vscode.ExtensionContext, openClaudeWindow: () => Promise<void>): void {
  context.subscriptions.push(vscode.commands.registerCommand("claudeCacheSessions.openCacheWindow", (ttl?: string) =>
    openCacheWorkspace(context, ttl).catch(reportLaunchError)));
  void resumeLaunch(context, openClaudeWindow).catch(reportLaunchError);
}
