using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("Lanterns of Briar Crown Setup")]
[assembly: AssemblyProduct("Lanterns of Briar Crown")]
[assembly: AssemblyVersion("1.0.1.0")]

internal static class Setup {
    const string Title = "Lanterns of Briar Crown";
    static readonly string Programs = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs");
    static readonly string Game = Path.Combine(Programs, Title);
    static readonly string DesktopLink = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), Title + ".lnk");

    // Recognize the published v1.0.0 files, never an arbitrary same-named directory.
    static bool Matches(string relative, string expected) {
        string file = Path.Combine(Game, relative);
        if (!File.Exists(file) || (File.GetAttributes(file) & FileAttributes.ReparsePoint) != 0) return false;
        using (var sha = System.Security.Cryptography.SHA256.Create())
        using (var stream = File.OpenRead(file))
            return BitConverter.ToString(sha.ComputeHash(stream)).Replace("-", "") == expected;
    }

    static bool IsOriginalGame() {
        return Directory.Exists(Game) && (File.GetAttributes(Game) & FileAttributes.ReparsePoint) == 0
            && Matches("Play.html", "72F67B20604093BB510B0249E8BA695E21AD5D0D1C94E0313A609BFEDA146087")
            && Matches(@"assets\adventure.js", "3ABDFDFD4D2B74B878A21EC26495DB0D39471C6B915126B832C8182C2A4758B1");
    }

    static readonly string Page = Path.Combine(Game, "Play.html");
    static readonly string Edge = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe");
    static readonly string AppArguments = "--app=" + new Uri(Page).AbsoluteUri;

    static bool CanReplaceLink(dynamic shell) {
        if (!File.Exists(DesktopLink) || (File.GetAttributes(DesktopLink) & FileAttributes.ReparsePoint) != 0) return false;
        dynamic existing = shell.CreateShortcut(DesktopLink);
        string target = existing.TargetPath;
        return (String.Equals(target, Edge, StringComparison.OrdinalIgnoreCase) && existing.Arguments == AppArguments)
            || (String.Equals(target, Page, StringComparison.OrdinalIgnoreCase) && existing.Arguments == "");
    }

    static void Install(bool update = false) {
        dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
        bool replaceLink = File.Exists(DesktopLink);
        if (update ? !IsOriginalGame() || (replaceLink && !CanReplaceLink(shell)) : Directory.Exists(Game) || replaceLink)
            throw new IOException("An existing folder or shortcut could not be safely replaced. No changes were made.");

        string token = Guid.NewGuid().ToString("N");
        string staging = Game + "-" + token;
        string backup = Game + " - v1 backup " + token.Substring(0, 8);
        string newLink = DesktopLink + "." + token + ".lnk";
        Directory.CreateDirectory(staging);
        try {
            using (Stream stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("Game.zip"))
            using (ZipArchive zip = new ZipArchive(stream, ZipArchiveMode.Read))
                zip.ExtractToDirectory(staging);
            string payload = Path.Combine(staging, Title);
            foreach (string file in new [] { "Play.html", "Lantern.ico", @"assets\adventure.js", @"music\hearth.mp3" })
                if (!File.Exists(Path.Combine(payload, file))) throw new InvalidDataException("The game files are incomplete.");

            // Keep Play.html at its original location so browser saves remain available.
            // Retain the entire previous folder, including player files, on success.
            if (update) Directory.Move(Game, backup);
            bool moved = false;
            try {
                Directory.Move(payload, Game);
                moved = true;
                dynamic shortcut = shell.CreateShortcut(newLink);
                if (File.Exists(Edge)) {
                    shortcut.TargetPath = Edge;
                    shortcut.Arguments = AppArguments;
                } else shortcut.TargetPath = Page;
                shortcut.WorkingDirectory = Game;
                shortcut.Description = "Play Chapters 1-5 offline";
                shortcut.IconLocation = Path.Combine(Game, "Lantern.ico") + ",0";
                shortcut.Save();
                if (replaceLink) {
                    File.Copy(DesktopLink, Path.Combine(backup, Title + ".lnk"));
                    File.Replace(newLink, DesktopLink, null);
                } else File.Move(newLink, DesktopLink);
            } catch {
                if (moved) Directory.Move(Game, payload);
                if (update) Directory.Move(backup, Game);
                throw;
            }
        } finally {
            if (File.Exists(newLink)) File.Delete(newLink);
            if (Directory.Exists(staging)) Directory.Delete(staging, true);
        }
    }


    [STAThread]
    static int Main(string[] args) {
        // Packaging checks use the same installation without opening a game window.
        if (args.Length == 1 && args[0] == "--install-only") {
            try { Install(); return 0; } catch (Exception ex) { Console.Error.WriteLine(ex.Message); return 1; }
        }
        Application.EnableVisualStyles();
        using (var window = new Form()) {
            window.Text = Title + " Setup";
            window.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            window.Font = new Font("Segoe UI", 10);
            window.StartPosition = FormStartPosition.CenterScreen;
            window.FormBorderStyle = FormBorderStyle.FixedDialog;
            window.MaximizeBox = false;
            window.AutoScaleMode = AutoScaleMode.Dpi;
            window.ClientSize = new Size(510, 264);
            window.BackColor = Color.FromArgb(16, 39, 42);
            window.ForeColor = Color.FromArgb(249, 238, 209);
            var heading = new Label { Text = Title, Font = new Font("Georgia", 21), ForeColor = Color.FromArgb(255, 208, 132), AutoSize = true, Left = 23, Top = 24 };
            var detail = new Label { Text = "Chapters 1-5   /   Offline adventure\n\nInstall for this Windows account and add a desktop shortcut.\n\n" + Game, Left = 26, Top = 74, Width = 462, Height = 118 };
            var action = new Button { Text = "Install", Left = 344, Top = 204, Width = 140, Height = 38, FlatStyle = FlatStyle.Flat, ForeColor = window.BackColor, BackColor = heading.ForeColor };
            var cancel = new Button { Text = "Cancel", DialogResult = DialogResult.Cancel, Left = 225, Top = 204, Width = 105, Height = 38, FlatStyle = FlatStyle.Flat };
            bool update = IsOriginalGame();
            if (update) {
                detail.Text = "Update Chapters 1-5 in place? Save to disk and close the game first. Setup will keep a backup of the old folder beside the new one.\n\n" + Game;
                action.Text = "Update";
            }
            bool installed = false;
            action.Click += delegate {
                try {
                    if (installed) { Process.Start(DesktopLink); window.Close(); return; }
                    action.Enabled = false;
                    detail.Text = "Unpacking the adventure...";
                    window.Refresh();
                    Install(update);
                    installed = true;
                    detail.Text = "Welcome, Liam!\n\nYour adventure is ready. Choose New Adventure to begin.\nNext time, use the lantern shortcut on your desktop.";
                    action.Text = "Play";
                    cancel.Text = "Close";
                    action.Enabled = true;
                } catch (Exception ex) {
                    MessageBox.Show(window, ex.Message, Title);
                    window.Close();
                }
            };
            window.Controls.AddRange(new Control[] {heading, detail, cancel, action});
            window.AcceptButton = action;
            window.CancelButton = cancel;
            Application.Run(window);
        }
        return 0;
    }
}
