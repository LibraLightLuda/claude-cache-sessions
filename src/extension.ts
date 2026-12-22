import { join } from "node:path";
import * as vscode from "vscode";
import { registerGraphicalCache } from "./graphical";
import { registerUpdates } from "./update";

function newSession(ttl: "1h" | "5m"): void {
  const executable = vscode.workspace
    .getConfiguration("claudeCacheSessions")
    .get<string>("executablePath", "claude") || "claude";

  // Pass the path as data so spaces and shell metacharacters stay literal.
  const launcher = process.platform === "win32"
    ? {
      shellPath: join(process.env.SystemRoot ?? "C:\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe"),
      shellArgs: [
        "-NoLogo", "-NoProfile", "-Command",
        "& (Get-Command -Name $env:CLAUDE_CACHE_SESSIONS_EXECUTABLE -CommandType Application -TotalCount 1 -ErrorAction Stop).Source",
      ],
    }
    : {
      shellPath: "/bin/sh",
      shellArgs: ["-c", 'exec "$CLAUDE_CACHE_SESSIONS_EXECUTABLE"'],
    };

  const terminal = vscode.window.createTerminal({
    ...launcher,
    name: `Claude Code [${ttl}]`,
    env: {
      CLAUDE_CODE_PROMPT_CACHE_TTL: ttl,
      CLAUDE_CACHE_SESSIONS_EXECUTABLE: executable,
    },
  });
  terminal.show();
}

async function pickSession(): Promise<void> {
  const choice = await vscode.window.showQuickPick([
    { label: "1 hour", description: "1h", ttl: "1h" },
    { label: "5 minutes", description: "5m", ttl: "5m" },
  ] as const, { placeHolder: "Choose a prompt cache duration for Claude Code" });

  if (choice) newSession(choice.ttl);
}

async function openClaudeWindow(inCurrentWindow = false): Promise<boolean> {
  const claude = vscode.extensions.getExtension("anthropic.claude-code");
  if (!claude) {
    const action = await vscode.window.showInformationMessage(
      "Install or enable the official Claude Code extension by Anthropic to open a conversation window.",
      "Find Claude Code",
    );
    if (action === "Find Claude Code") {
      await vscode.commands.executeCommand("workbench.extensions.search", "@id:anthropic.claude-code");
    }
    return false;
  }

  try {
    await claude.activate();
    if (inCurrentWindow) {
      // This is already an independent VS Code window. Open Claude in its editor.
      const commands = await vscode.commands.getCommands();
      const command = commands.includes("claude-vscode.primaryEditor.open")
        ? "claude-vscode.primaryEditor.open"
        : "claude-vscode.editor.open";
      await vscode.commands.executeCommand(command);
    } else {
      await vscode.commands.executeCommand("claude-vscode.window.open");
    }
    return true;
  } catch (error) {
    console.warn("Could not open the Claude Code conversation window:", error);
    void vscode.window.showErrorMessage("Claude Code could not open a new window. Update or re-enable the Anthropic Claude Code extension and try again.");
    return false;
  }
}

export function activate(context: vscode.ExtensionContext): void {
  const launcher = vscode.window.createStatusBarItem("claudeCacheSessions.launcher", vscode.StatusBarAlignment.Left);
  launcher.name = "Claude Code Window (5m)";
  launcher.text = "$(window) Claude Window [5m]";
  launcher.tooltip = "Open a new graphical Claude Code window with a 5-minute prompt cache";
  launcher.command = {
    command: "claudeCacheSessions.openCacheWindow",
    title: launcher.tooltip,
    arguments: ["5m"],
  };

  context.subscriptions.push(
    launcher,
    vscode.commands.registerCommand("claudeCacheSessions.openWindow", () => openClaudeWindow()),
    vscode.commands.registerCommand("claudeCacheSessions.newSession", pickSession),
    vscode.commands.registerCommand("claudeCacheSessions.newOneHour", () => newSession("1h")),
    vscode.commands.registerCommand("claudeCacheSessions.newFiveMinutes", () => newSession("5m")),
  );
  launcher.show();
  registerGraphicalCache(context, openClaudeWindow);
  registerUpdates(context);
}
