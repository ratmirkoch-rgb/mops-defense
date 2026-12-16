//go:build windows

package main

import (
	_ "embed"
	"encoding/json"
	webview "github.com/jchv/go-webview2"
	"golang.org/x/sys/windows"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"unsafe"
)

//go:embed index.html
var game string

func message(s string) {
	msg, _ := windows.UTF16PtrFromString(s)
	title, _ := windows.UTF16PtrFromString("Мопс на страже")
	windows.NewLazySystemDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(msg)), uintptr(unsafe.Pointer(title)), 16)
}
func main() {
	runtime.LockOSThread()
	root, err := os.UserCacheDir()
	if err != nil {
		message("Не найдена папка локальных данных Windows. / Windows local data folder not found.")
		return
	}
	dir := filepath.Join(root, "MopsDefense")
	if os.MkdirAll(dir, 0700) != nil {
		message("Не удалось создать папку игры. / Could not create the game folder.")
		return
	}
	w := webview.NewWithOptions(webview.WebViewOptions{
		DataPath: filepath.Join(dir, "WebView2"), AutoFocus: true,
		WindowOptions: webview.WindowOptions{Title: "Pug on Guard 4.2.0", Center: true, Width: 1152, Height: 648, IconId: 1},
	})
	if w == nil {
		message("Не удалось открыть игру. Проверьте установку Microsoft Edge WebView2 Runtime. / Game could not start. Check your Microsoft Edge WebView2 Runtime installation.")
		return
	}
	defer w.Destroy()
	w.SetSize(640, 360, webview.HintMin)
	path := filepath.Join(dir, "campaign-v4.json")
	data, readErr := os.ReadFile(path)
	if os.IsNotExist(readErr) {
		data, readErr = os.ReadFile(filepath.Join(dir, "campaign-v2.json"))
	}
	if os.IsNotExist(readErr) {
		data, _ = os.ReadFile(filepath.Join(dir, "progress.json"))
	}
	prefs := struct {
		Full bool `json:"full"`
	}{true}
	_ = json.Unmarshal(data, &prefs)
	display := &displayState{handle: uintptr(w.Window())}
	if err := w.Bind("setDisplay", func(full bool) { w.Dispatch(func() { display.apply(full) }) }); err != nil {
		message("Не удалось подключить настройки экрана. / Could not load display settings.")
		return
	}
	if err := w.Bind("setGameLanguage", func(lang string) {
		title := "Мопс на страже 4.2.0"
		if lang == "en" {
			title = "Pug on Guard 4.2.0"
		}
		w.Dispatch(func() { w.SetTitle(title) })
	}); err != nil {
		message("Не удалось подключить выбор языка. / Could not set the language.")
		return
	}
	display.apply(prefs.Full)
	initial, _ := json.Marshal(string(data))
	err = w.Bind("writeCheckpoint", func(s string) bool {
		if len(s) > 4096 || !json.Valid([]byte(s)) {
			return false
		}
		tmp := path + ".tmp"
		return os.WriteFile(tmp, []byte(s), 0600) == nil && os.Rename(tmp, path) == nil
	})
	if err != nil {
		message("Не удалось подключить сохранения. / Could not enable saves.")
		return
	}
	w.SetHtml(strings.Replace(game, "<script>", "<script>\"use strict\";window.initialSave="+string(initial)+";", 1))
	w.Run()
}
