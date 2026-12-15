!macro customInstall
  Push $0
  FileOpen $0 "$INSTDIR\resources\install.stamp" w
  FileWrite $0 "TSS"
  FileClose $0
  Pop $0
!macroend
