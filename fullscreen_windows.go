//go:build windows

package main

import (
	"golang.org/x/sys/windows"
	"unsafe"
)

type bounds struct{ Left, Top, Right, Bottom int32 }
type monitorInfo struct {
	Size          uint32
	Monitor, Work bounds
	Flags         uint32
}
type displayState struct {
	handle, style, maximized uintptr
	normal                   bounds
	full                     bool
}

// Only the game window is changed. Keep the current monitor's desktop mode.
func (s *displayState) apply(full bool) {
	if s.full == full {
		return
	}
	u := windows.NewLazySystemDLL("user32.dll")
	h := s.handle
	const styleIndex = ^uintptr(15) // GWL_STYLE (-16)
	const frame = 0x00cf0000        // WS_OVERLAPPEDWINDOW
	rect, style := s.normal, s.style
	if full {
		mon, _, _ := u.NewProc("MonitorFromWindow").Call(h, 2)
		var info monitorInfo
		info.Size = uint32(unsafe.Sizeof(info))
		if ok, _, _ := u.NewProc("GetMonitorInfoW").Call(mon, uintptr(unsafe.Pointer(&info))); ok == 0 {
			return
		}
		s.maximized, _, _ = u.NewProc("IsZoomed").Call(h)
		if s.maximized != 0 {
			u.NewProc("ShowWindow").Call(h, 9)
		}
		u.NewProc("GetWindowRect").Call(h, uintptr(unsafe.Pointer(&s.normal)))
		s.style, _, _ = u.NewProc("GetWindowLongW").Call(h, styleIndex)
		style = s.style &^ frame
		rect = info.Monitor
	}
	u.NewProc("SetWindowLongW").Call(h, styleIndex, style)
	u.NewProc("SetWindowPos").Call(h, 0, uintptr(rect.Left), uintptr(rect.Top), uintptr(rect.Right-rect.Left), uintptr(rect.Bottom-rect.Top), 0x34)
	if !full && s.maximized != 0 {
		u.NewProc("ShowWindow").Call(h, 3)
	}
	s.full = full
}
