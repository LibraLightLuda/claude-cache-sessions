using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Threading.Tasks;
using System.Windows.Forms;

internal static class Setup
{
    private const string Title = "Claude Cache Sessions";

    [STAThread]
    private static int Main(string[] args)
    {
        bool quiet = Array.IndexOf(args, "--quiet") >= 0;
        string temporaryDirectory = null;
        try
        {
            string cli = FindCode();
            temporaryDirectory = Path.Combine(Path.GetTempPath(), "claude-cache-" + Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(temporaryDirectory);
            string vsix = Path.Combine(temporaryDirectory, "claude-cache-sessions.vsix");
            using (Stream source = Assembly.GetExecutingAssembly().GetManifestResourceStream("extension.vsix"))
            using (FileStream destination = File.Create(vsix))
                source.CopyTo(destination);

            Install(cli, vsix);
            if (!quiet)
                MessageBox.Show("Installed successfully.\n\nOpen VS Code or run Developer: Reload Window, then click Claude Window [5m].",
                    Title, MessageBoxButtons.OK, MessageBoxIcon.Information);
            return 0;
        }
        catch (Exception error)
        {
            if (quiet)
                Console.Error.WriteLine(error.Message);
            else
                MessageBox.Show(error.Message, Title, MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
        finally
        {
            if (temporaryDirectory != null)
            {
                try { Directory.Delete(temporaryDirectory, true); }
                catch (IOException) { }
                catch (UnauthorizedAccessException) { }
            }
        }
    }

    private static string FindCode()
    {
        foreach (string entry in (Environment.GetEnvironmentVariable("PATH") ?? "").Split(Path.PathSeparator))
        {
            string directory = entry.Trim().Trim('"');
            if (!Path.IsPathRooted(directory))
                continue;
            string candidate = Path.Combine(directory, "code.cmd");
            if (File.Exists(candidate))
                return candidate;
        }

        string[] roots = {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs"),
            Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),
            Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86)
        };
        foreach (string root in roots)
        {
            string candidate = Path.Combine(root, @"Microsoft VS Code\bin\code.cmd");
            if (File.Exists(candidate))
                return candidate;
        }
        throw new InvalidOperationException("Install Microsoft Visual Studio Code first (https://code.visualstudio.com/). For a custom installation, add its bin folder to PATH and run Setup again.");
    }

    private static void Install(string cli, string vsix)
    {
        var start = new ProcessStartInfo
        {
            FileName = Path.Combine(Environment.SystemDirectory, "cmd.exe"),
            Arguments = "/d /v:off /s /c \"\"%CLAUDE_CACHE_INSTALL_CLI%\" --install-extension \"%CLAUDE_CACHE_INSTALL_VSIX%\"\"",
            UseShellExecute = false,
            CreateNoWindow = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            WorkingDirectory = Path.GetDirectoryName(cli)
        };
        // Pass paths through child-process environment variables to preserve spaces.
        start.EnvironmentVariables["CLAUDE_CACHE_INSTALL_CLI"] = cli;
        start.EnvironmentVariables["CLAUDE_CACHE_INSTALL_VSIX"] = vsix;
        string nodeOptions = start.EnvironmentVariables["NODE_OPTIONS"] ?? "";
        start.EnvironmentVariables["NODE_OPTIONS"] = (nodeOptions + " --disable-warning=DEP0169").Trim();

        string details;
        if (Run(start, out details) == 0)
            return;
        // Older VS Code builds can use a Node version without this option.
        if (details.IndexOf("--disable-warning", StringComparison.OrdinalIgnoreCase) >= 0 &&
            (details.IndexOf("bad option", StringComparison.OrdinalIgnoreCase) >= 0 ||
             details.IndexOf("not allowed", StringComparison.OrdinalIgnoreCase) >= 0))
        {
            start.EnvironmentVariables["NODE_OPTIONS"] = nodeOptions;
            if (Run(start, out details) == 0)
                return;
        }
        throw new InvalidOperationException("VS Code could not install the extension.\n\n" + details);
    }

    private static int Run(ProcessStartInfo start, out string details)
    {
        using (Process process = Process.Start(start))
        {
            Task<string> output = process.StandardOutput.ReadToEndAsync();
            Task<string> errors = process.StandardError.ReadToEndAsync();
            process.WaitForExit();
            Task.WaitAll(output, errors);
            details = output.Result + "\n" + errors.Result;
            return process.ExitCode;
        }
    }
}
