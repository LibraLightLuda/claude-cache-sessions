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

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand("claudeCacheSessions.newOneHour", () => newSession("1h")),
    vscode.commands.registerCommand("claudeCacheSessions.newFiveMinutes", () => newSession("5m")),
  );
  registerUpdates(context);
}
