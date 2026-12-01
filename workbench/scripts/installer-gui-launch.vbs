Option Explicit
Dim fs, shell, root, node, script, command
Set fs = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")
root = fs.GetParentFolderName(WScript.ScriptFullName)
node = fs.BuildPath(root, "runtime\node\node.exe")
script = fs.BuildPath(root, "workbench\scripts\installer-gui-server.mjs")
If Not fs.FileExists(node) Or Not fs.FileExists(script) Then
    MsgBox "Installer files are missing. Extract the entire package first.", 16, "Hermes Portable"
    WScript.Quit 1
End If
shell.Environment("PROCESS")("NODE_OPTIONS") = ""
shell.Environment("PROCESS")("NODE_PATH") = ""
command = Chr(34) & node & Chr(34) & " " & Chr(34) & script & Chr(34)
On Error Resume Next
shell.Run command, 0, False
If Err.Number <> 0 Then
    MsgBox "Unable to open the installer. Use Install-GUI.bat for diagnostics.", 16, "Hermes Portable"
    WScript.Quit 1
End If
