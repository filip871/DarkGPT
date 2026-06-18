Set objShell = CreateObject("WScript.Shell")
strPath = "D:\\DarkGPT-2"
objShell.CurrentDirectory = strPath
objShell.Run "cmd /c cd /d """ & strPath & """ && npm run start", 0, False
