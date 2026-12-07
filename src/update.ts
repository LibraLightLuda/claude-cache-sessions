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
  const checkKey = "lastUpdateCheck";
  let checking = false;
  let pendingVersion: string | undefined;

  async function check(manual: boolean): Promise<void> {
    if (!canUpdate) {
      if (manual) void vscode.window.showInformationMessage("Claude Cache Sessions updates are available in local desktop VS Code.");
      return;
    }
    if (checking) return;
    if (!manual) {
      const settings = vscode.workspace.getConfiguration("extensions");
      const autoUpdate = settings.get<boolean | string>("autoUpdate");
      if (!vscode.workspace.getConfiguration("claudeCacheSessions").get("autoUpdate", true) ||
          autoUpdate === false || autoUpdate === "off" || !settings.get("autoCheckUpdates", true) ||
          Date.now() - context.globalState.get(checkKey, 0) < interval) return;
    }

    checking = true;
    try {
      if (!manual) await context.globalState.update(checkKey, Date.now());
      const version = await installUpdate(pendingVersion ?? context.extension.packageJSON.version);
      if (version) pendingVersion = version;
      if (version || (manual && pendingVersion)) {
        void vscode.window.showInformationMessage(
          `Claude Cache Sessions v${pendingVersion} is ready. Reload VS Code to apply it.`,
          "Reload Window",
        ).then(selection => {
          if (selection === "Reload Window") return vscode.commands.executeCommand("workbench.action.reloadWindow");
        });
      } else if (manual) {
        void vscode.window.showInformationMessage("Claude Cache Sessions is up to date.");
      }
    } catch (error) {
      console.warn("Claude Cache Sessions update check failed:", error);
      if (manual) void vscode.window.showWarningMessage(`Claude Cache Sessions update failed. ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      checking = false;
    }
  }

  context.subscriptions.push(vscode.commands.registerCommand("claudeCacheSessions.checkForUpdates", () => check(true)));
  if (canUpdate) {
    void check(false);
    const timer = setInterval(() => void check(false), interval);
    context.subscriptions.push(new vscode.Disposable(() => clearInterval(timer)));
  }
}
