Option Explicit

Dim shell
Dim fso
Dim projectDir
Dim electronExe
Dim command
Dim process

Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

projectDir = fso.GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = projectDir

electronExe = fso.BuildPath(projectDir, "node_modules\electron\dist\electron.exe")

If fso.FileExists(electronExe) Then
  command = Chr(34) & electronExe & Chr(34) & " " & Chr(34) & projectDir & Chr(34)
  Set process = shell.Exec(command)
Else
  MsgBox "Electron not found. Please run npm install first.", vbExclamation, "Desktop Todo Assistant"
End If
