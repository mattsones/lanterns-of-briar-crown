using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("Lanterns of Briar Crown Setup")]
[assembly: AssemblyProduct("Lanterns of Briar Crown")]
[assembly: AssemblyVersion("1.0.0.0")]

internal static class Setup {
    const string Title = "Lanterns of Briar Crown";
    static readonly string Programs = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs");
    static readonly string Game = Path.Combine(Programs, Title);
    static readonly string DesktopLink = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), Title + ".lnk");

    static void Install() {
        if (Directory.Exists(Game) || File.Exists(DesktopLink))
            throw new IOException("A copy or shortcut already exists. Open the game from your desktop. No files were replaced.");

        // Extract only the bundled game into a fresh directory before publishing it.
        string staging = Path.Combine(Programs, Title + "-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(staging);
        try {
            using (Stream stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("Game.zip"))
            using (ZipArchive zip = new ZipArchive(stream, ZipArchiveMode.Read))
                zip.ExtractToDirectory(staging);
            string payload = Path.Combine(staging, Title);
            foreach (string file in new [] { "Play.html", "Crown.ico", @"assets\adventure.js", @"music\hearth.mp3" })
                if (!File.Exists(Path.Combine(payload, file))) throw new InvalidDataException("The game files are incomplete.");
            Directory.Move(payload, Game);
        } finally {
            if (Directory.Exists(staging)) Directory.Delete(staging, true);
        }

        string page = Path.Combine(Game, "Play.html");
        string edge = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe");
        try {
            dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
            dynamic shortcut = shell.CreateShortcut(DesktopLink);
            if (File.Exists(edge)) {
                shortcut.TargetPath = edge;
                shortcut.Arguments = "--app=" + new Uri(page).AbsoluteUri;
            } else shortcut.TargetPath = page;
            shortcut.WorkingDirectory = Game;
            shortcut.Description = "Play Chapters 1-5 offline";
            shortcut.IconLocation = Path.Combine(Game, "Crown.ico") + ",0";
            shortcut.Save();
            if (!File.Exists(DesktopLink)) throw new IOException();
        } catch {
            throw new IOException("The game installed, but Windows could not create the shortcut. Open " + page);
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
            bool installed = false;
            action.Click += delegate {
                try {
                    if (installed) { Process.Start(DesktopLink); window.Close(); return; }
                    action.Enabled = false;
                    detail.Text = "Unpacking the adventure...";
                    window.Refresh();
                    Install();
                    installed = true;
                    detail.Text = "Welcome, Liam!\n\nYour adventure is ready. Choose New Adventure to begin.\nNext time, use the crown shortcut on your desktop.";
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
