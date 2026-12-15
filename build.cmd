@echo off
setlocal
node pc\build.js || exit /b 1
set GOOS=windows
set GOARCH=amd64
set CGO_ENABLED=0
go run github.com/akavel/rsrc@v0.10.2 -arch amd64 -ico pug.ico -manifest app.manifest -o resource_windows_amd64.syso || exit /b 1
go build -trimpath -ldflags="-s -w -H=windowsgui" -o MopsDefense.exe .
