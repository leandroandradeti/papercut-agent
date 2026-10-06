Option Explicit

Dim shell, fileSystem, root, batchPath, shortcutPath, shortcut, commandLine
Set shell = CreateObject("WScript.Shell")
Set fileSystem = CreateObject("Scripting.FileSystemObject")

root = fileSystem.GetParentFolderName(WScript.ScriptFullName)
batchPath = root & "\start-overlay.bat"
shortcutPath = shell.SpecialFolders("Desktop") & "\PaperCut Monitor Popup.lnk"
commandLine = Chr(34) & batchPath & Chr(34)

Set shortcut = shell.CreateShortcut(shortcutPath)
shortcut.TargetPath = shell.ExpandEnvironmentStrings("%ComSpec%")
shortcut.Arguments = "/c " & commandLine
shortcut.WorkingDirectory = root
shortcut.Description = "Inicia o popup C# do PaperCut Monitor"
shortcut.IconLocation = shell.ExpandEnvironmentStrings("%SystemRoot%\System32\shell32.dll") & ",21"
shortcut.WindowStyle = 7
shortcut.Save

WScript.Echo "Atalho criado em: " & shortcutPath