import { createHash } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as vscode from "vscode";

const repository = "LibraLightLuda/claude-cache-sessions";
const interval = 24 * 60 * 60 * 1000;
const versionPattern = /^v?(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/;

interface Release {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  assets: Array<{ name: string; state: string; digest: string; size: number }>;
}

async function get(url: string): Promise<Response> {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}.`);
  return response;
}

async function installUpdate(current: string): Promise<string | undefined> {
  const response = await get(`https://api.github.com/repos/${repository}/releases/latest`);
  const release = await response.json() as Release;
  const target = (release.tag_name ?? "").match(versionPattern);
  const installed = current.match(versionPattern);
  if (release.draft || release.prerelease || !target || !installed) return;

  const parts = target.slice(1).map(Number);
  const changed = parts.findIndex((part, index) => part !== Number(installed[index + 1]));
  if (changed < 0 || parts[changed] < Number(installed[changed + 1])) return;

  const version = parts.join(".");
  const filename = `claude-cache-sessions-${version}.vsix`;
  const asset = release.assets.find(item => item.name === filename && item.state === "uploaded");
  if (!asset || !/^sha256:[a-f0-9]{64}$/.test(asset.digest) ||
      !Number.isSafeInteger(asset.size) || asset.size < 1 || asset.size > 10 * 1024 * 1024) {
    throw new Error(`Release v${version} has no verifiable VSIX.`);
  }

  const download = await get(`https://github.com/${repository}/releases/download/v${version}/${filename}`);
  const contents = Buffer.from(await download.arrayBuffer());
  const digest = createHash("sha256").update(contents).digest("hex");
  if (contents.length !== asset.size || asset.digest !== `sha256:${digest}`) {
    throw new Error(`Release v${version} VSIX failed verification.`);
  }

  const folder = await mkdtemp(join(tmpdir(), "claude-cache-sessions-"));
  try {
    const path = join(folder, filename);
    await writeFile(path, contents);
    await vscode.commands.executeCommand("workbench.extensions.installExtension", vscode.Uri.file(path));
  } finally {
    await rm(folder, { recursive: true, force: true }).catch(console.warn);
  }
  return version;
}

export function registerUpdates(context: vscode.ExtensionContext): void {
  const canUpdate = context.extensionMode === vscode.ExtensionMode.Production && !vscode.env.remoteName;
  const current = context.extension.packageJSON.version as string;
  let checking: Promise<string | undefined> | undefined;
  let pendingVersion: string | undefined;

  const button = vscode.window.createStatusBarItem("claudeCacheSessions.update", vscode.StatusBarAlignment.Left);
  button.name = "Claude Cache Sessions Update";
  button.text = "$(sync) Claude Update";
  button.tooltip = `Claude Cache Sessions v${current} — Check for and install the latest release`;
  button.command = "claudeCacheSessions.checkForUpdates";
  if (canUpdate) button.show();
  context.subscriptions.push(button);

  function showReload(): void {
    button.text = "$(cloud-download) Claude Reload";
    button.tooltip = `Claude Cache Sessions v${pendingVersion} installed. Click to reload VS Code.`;
    button.command = "workbench.action.reloadWindow";
    void vscode.window.showInformationMessage(
      `Claude Cache Sessions v${pendingVersion} is ready. Reload VS Code to apply it.`,
      "Reload Window",
    ).then(selection => {
      if (selection === "Reload Window") return vscode.commands.executeCommand("workbench.action.reloadWindow");
    });
  }

  async function check(manual: boolean): Promise<void> {
    if (!canUpdate) {
      if (manual) void vscode.window.showInformationMessage("Claude Cache Sessions updates are available in local desktop VS Code.");
      return;
    }
    if (pendingVersion) {
      if (manual) showReload();
      return;
    }
    if (!manual) {
      const settings = vscode.workspace.getConfiguration("extensions");
      const autoUpdate = settings.get<boolean | string>("autoUpdate");
      if (!vscode.workspace.getConfiguration("claudeCacheSessions").get("autoUpdate", true) ||
          autoUpdate === false || autoUpdate === "off" || !settings.get("autoCheckUpdates", true)) return;
      if (checking) return;
    }

    if (!checking) {
      button.text = "$(sync~spin) Claude Update";
      button.tooltip = "Checking GitHub and installing any available update";
      checking = installUpdate(current).then(version => {
        if (version) {
          pendingVersion = version;
          showReload();
        }
        return version;
      }).finally(() => {
        checking = undefined;
        if (!pendingVersion) {
          button.text = "$(sync) Claude Update";
          button.tooltip = `Claude Cache Sessions v${current} — Check for and install the latest release`;
        }
      });
    }
    try {
      const version = await checking;
      if (manual && !version) {
        void vscode.window.showInformationMessage(`Claude Cache Sessions v${current} is up to date.`);
      }
    } catch (error) {
      console.warn("Claude Cache Sessions update check failed:", error);
      if (manual) void vscode.window.showWarningMessage(`Claude Cache Sessions update failed. ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  context.subscriptions.push(vscode.commands.registerCommand("claudeCacheSessions.checkForUpdates", () => check(true)));
  if (canUpdate) {
    void check(false);
    const timer = setInterval(() => void check(false), interval);
    context.subscriptions.push(new vscode.Disposable(() => clearInterval(timer)));
  }
}
