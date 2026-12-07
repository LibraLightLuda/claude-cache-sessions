import { join } from "node:path";
import * as vscode from "vscode";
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

export function activate(context: vscode.ExtensionContext): void {
  const launcher = vscode.window.createStatusBarItem("claudeCacheSessions.launcher", vscode.StatusBarAlignment.Left);
  launcher.name = "Claude Cache Sessions";
  launcher.text = "$(terminal) Claude Cache";
  launcher.tooltip = "Start a Claude Code session with a 1-hour or 5-minute cache";
  launcher.command = "claudeCacheSessions.newSession";

  context.subscriptions.push(
    launcher,
    vscode.commands.registerCommand("claudeCacheSessions.newSession", pickSession),
    vscode.commands.registerCommand("claudeCacheSessions.newOneHour", () => newSession("1h")),
    vscode.commands.registerCommand("claudeCacheSessions.newFiveMinutes", () => newSession("5m")),
  );
  launcher.show();
  registerUpdates(context);
}
