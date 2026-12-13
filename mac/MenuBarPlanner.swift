// adhd-me · macOS 桌面版
//
// 标准窗口（红/黄/绿三个按钮），可调大小、最小化。
// ⌘⇧M 或菜单「迷你窗口」：缩到屏幕右下角、置顶，只显示 To-Do。
//
// 编译：mac/build.sh

import Cocoa
import WebKit
import Network
import UniformTypeIdentifiers

func shellLog(_ message: String) {
    let line = "[" + ISO8601DateFormatter().string(from: Date()) + "] " + message + "\n"
    let url = URL(fileURLWithPath: "/tmp/adhdme-shell.log")
    if let handle = try? FileHandle(forWritingTo: url) {
        handle.seekToEndOfFile()
        handle.write(Data(line.utf8))
        handle.closeFile()
    } else {
        try? line.write(to: url, atomically: true, encoding: .utf8)
    }
}

// MARK: - 极简静态文件服务器（只监听 127.0.0.1）

final class LocalServer {
    private let root: URL
    private var listener: NWListener?
    // 固定端口：localStorage 按 origin 隔离，换端口会让用户以为数据丢了
    private let candidates: [UInt16] = [17865]
    private var index = 0
    private let queue = DispatchQueue(label: "adhdme.local.server")
    var onReady: ((UInt16) -> Void)?
    var onFail: (() -> Void)?

    init(root: URL) { self.root = root }

    func start() { tryNext() }

    private func tryNext() {
        guard index < candidates.count else { onFail?(); return }
        let port = candidates[index]
        index += 1

        let params = NWParameters.tcp
        params.allowLocalEndpointReuse = true
        params.requiredLocalEndpoint = .hostPort(
            host: "127.0.0.1",
            port: NWEndpoint.Port(rawValue: port)!
        )

        let listener: NWListener
        do {
            listener = try NWListener(using: params)
        } catch {
            tryNext()
            return
        }

        listener.newConnectionHandler = { [weak self] conn in self?.handle(conn) }
        listener.stateUpdateHandler = { [weak self, weak listener] state in
            guard let self, let listener else { return }
            switch state {
            case .ready:
                self.listener = listener
                self.onReady?(port)
            case .failed:
                listener.cancel()
                self.tryNext()
            default:
                break
            }
        }
        listener.start(queue: queue)
    }

    private func handle(_ conn: NWConnection) {
        conn.start(queue: queue)
        conn.receive(minimumIncompleteLength: 1, maximumLength: 65536) { [weak self] data, _, _, error in
            guard let self else { conn.cancel(); return }
            guard error == nil, let data, let request = String(data: data, encoding: .utf8) else {
                conn.cancel()
                return
            }

            let firstLine = request.components(separatedBy: "\r\n").first ?? ""
            let parts = firstLine.split(separator: " ")
            guard parts.count >= 2 else { conn.cancel(); return }

            var path = String(parts[1])
            if let q = path.firstIndex(of: "?") { path = String(path[..<q]) }
            path = path.removingPercentEncoding ?? path
            if path == "/" { path = "/index.html" }

            let fileURL = self.root.appendingPathComponent(String(path.dropFirst())).standardizedFileURL
            let rootPath = self.root.standardizedFileURL.path
            guard fileURL.path == rootPath || fileURL.path.hasPrefix(rootPath + "/") else {
                self.send(conn, status: 403, body: Data("Forbidden".utf8), mime: "text/plain")
                return
            }
            guard let body = try? Data(contentsOf: fileURL) else {
                self.send(conn, status: 404, body: Data("Not found".utf8), mime: "text/plain")
                return
            }
            self.send(conn, status: 200, body: body, mime: Self.mimeType(for: fileURL.pathExtension))
        }
    }

    private func send(_ conn: NWConnection, status: Int, body: Data, mime: String) {
        let reason = status == 200 ? "OK" : (status == 404 ? "Not Found" : "Forbidden")
        let head = "HTTP/1.1 \(status) \(reason)\r\n"
            + "Content-Type: \(mime)\r\n"
            + "Content-Length: \(body.count)\r\n"
            + "Cache-Control: no-store\r\n"
            + "Connection: close\r\n\r\n"
        var out = Data(head.utf8)
        out.append(body)
        conn.send(content: out, completion: .contentProcessed { _ in conn.cancel() })
    }

    static func mimeType(for ext: String) -> String {
        switch ext.lowercased() {
        case "html", "htm": return "text/html; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "js": return "text/javascript; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "webp": return "image/webp"
        case "ico": return "image/x-icon"
        case "woff2": return "font/woff2"
        default: return "application/octet-stream"
        }
    }
}

// MARK: - App

final class DraggableWebView: WKWebView {
    var allowsWindowDrag = false
    override var mouseDownCanMoveWindow: Bool { allowsWindowDrag }
}

final class MainWindow: NSWindow {
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { true }
}

final class DragHandleView: NSView {
    var onExpand: (() -> Void)?
    var onPin: (() -> Void)?
    var pinRegion = NSRect.zero
    private var startMouse = NSPoint.zero
    private var startOrigin = NSPoint.zero
    private var moved = false

    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
    override func resetCursorRects() { addCursorRect(bounds, cursor: .openHand) }

    override func mouseDown(with event: NSEvent) {
        guard let window else { return }
        startMouse = NSEvent.mouseLocation
        startOrigin = window.frame.origin
        moved = false
    }

    override func mouseDragged(with event: NSEvent) {
        guard let window else { return }
        let now = NSEvent.mouseLocation
        let dx = now.x - startMouse.x
        let dy = now.y - startMouse.y
        if abs(dx) > 2 || abs(dy) > 2 { moved = true }
        window.setFrameOrigin(NSPoint(x: startOrigin.x + dx, y: startOrigin.y + dy))
    }

    override func mouseUp(with event: NSEvent) {
        let p = convert(event.locationInWindow, from: nil)
        guard !moved else { return }
        if pinRegion.contains(p) { onPin?() } else { onExpand?() }
    }
}

final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    private var window: NSWindow?
    private var webView: WKWebView?
    private var server: LocalServer?
    private var siteDir = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
    private var port: UInt16 = 0
    private var miniMode = false
    private var normalFrame: NSRect?
    private var expandFrame: NSRect?
    private var tabMode = false
    private var tabEdge = UserDefaults.standard.string(forKey: "AdhdMeTabEdge") ?? ""
    private var snapTimer: Timer?
    private var isSnapping = false
    private var tabPinned = UserDefaults.standard.object(forKey: "AdhdMeTabPinned") as? Bool ?? true
    private var pinItem: NSMenuItem?
    private var dragHandle: DragHandleView?
    private let frameKey = "AdhdMeMainWindowFrameV2"
    private let zh = (Locale.preferredLanguages.first ?? "en").hasPrefix("zh")

    func applicationDidFinishLaunching(_ notification: Notification) {
        // 单实例：第二次打开直接激活已有窗口，避免抢端口
        let bundleId = Bundle.main.bundleIdentifier ?? "local.adhdme.menubar"
        let others = NSRunningApplication.runningApplications(withBundleIdentifier: bundleId)
            .filter { $0.processIdentifier != NSRunningApplication.current.processIdentifier }
        if let other = others.first {
            other.activate(options: [.activateAllWindows])
            NSApp.terminate(nil)
            return
        }
        siteDir = AppDelegate.resolveSiteDir()
        shellLog("launch, site=\(siteDir.path)")
        buildMenu()
        buildWindow()
        startServer()
        NSApp.activate(ignoringOtherApps: true)
        window?.makeKeyAndOrderFront(nil)
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        true
    }

    static func resolveSiteDir() -> URL {
        let bundle = Bundle.main
        if let res = bundle.resourceURL?.appendingPathComponent("site"),
           FileManager.default.fileExists(atPath: res.appendingPathComponent("index.html").path) {
            return res
        }
        if let p = bundle.object(forInfoDictionaryKey: "SitePath") as? String, !p.isEmpty {
            let expanded = (p as NSString).expandingTildeInPath
            if FileManager.default.fileExists(atPath: expanded + "/index.html") {
                return URL(fileURLWithPath: expanded)
            }
        }
        return URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
    }

    // MARK: 菜单

    private func buildMenu() {
        let mainMenu = NSMenu()
        let about = zh ? "关于 adhd-me" : "About adhd-me"
        let miniTitle = zh ? "迷你窗口" : "Mini window"
        let quit = zh ? "退出 adhd-me" : "Quit adhd-me"
        let editTitle = zh ? "编辑" : "Edit"
        let undo = zh ? "撤销" : "Undo"
        let redoTitle = zh ? "重做" : "Redo"
        let cut = zh ? "剪切" : "Cut"
        let copy = zh ? "复制" : "Copy"
        let paste = zh ? "粘贴" : "Paste"
        let selectAll = zh ? "全选" : "Select All"
        let windowTitle = zh ? "窗口" : "Window"
        let minimize = zh ? "最小化" : "Minimize"
        let zoom = zh ? "缩放" : "Zoom"

        let appItem = NSMenuItem()
        mainMenu.addItem(appItem)
        let appMenu = NSMenu()
        appMenu.addItem(withTitle: about, action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
        let pdfItem = NSMenuItem(title: zh ? "导出 PDF…" : "Export PDF…", action: #selector(exportPDF), keyEquivalent: "p")
        pdfItem.keyEquivalentModifierMask = [.command]
        pdfItem.target = self
        appMenu.addItem(pdfItem)
        appMenu.addItem(.separator())
        let mini = NSMenuItem(title: miniTitle, action: #selector(toggleMini), keyEquivalent: "m")
        mini.keyEquivalentModifierMask = [.command, .shift]
        mini.target = self
        appMenu.addItem(mini)

        let tabItem = NSMenuItem(title: zh ? "收起到侧边" : "Collapse to side", action: #selector(toggleTab), keyEquivalent: "l")
        tabItem.keyEquivalentModifierMask = [.command, .shift]
        tabItem.target = self
        appMenu.addItem(tabItem)

        let pin = NSMenuItem(title: zh ? "侧边标签置顶" : "Side tab on top", action: #selector(togglePin), keyEquivalent: "p")
        pin.keyEquivalentModifierMask = [.command, .shift]
        pin.state = tabPinned ? .on : .off
        pin.target = self
        pinItem = pin
        appMenu.addItem(pin)

        appMenu.addItem(.separator())
        appMenu.addItem(withTitle: quit, action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        appItem.submenu = appMenu

        let editItem = NSMenuItem()
        mainMenu.addItem(editItem)
        let editMenu = NSMenu(title: editTitle)
        editMenu.addItem(withTitle: undo, action: Selector(("undo:")), keyEquivalent: "z")
        let redo = NSMenuItem(title: redoTitle, action: Selector(("redo:")), keyEquivalent: "z")
        redo.keyEquivalentModifierMask = [.command, .shift]
        editMenu.addItem(redo)
        editMenu.addItem(.separator())
        editMenu.addItem(withTitle: cut, action: Selector(("cut:")), keyEquivalent: "x")
        editMenu.addItem(withTitle: copy, action: Selector(("copy:")), keyEquivalent: "c")
        editMenu.addItem(withTitle: paste, action: Selector(("paste:")), keyEquivalent: "v")
        editMenu.addItem(withTitle: selectAll, action: Selector(("selectAll:")), keyEquivalent: "a")
        editItem.submenu = editMenu

        let windowItem = NSMenuItem()
        mainMenu.addItem(windowItem)
        let windowMenu = NSMenu(title: windowTitle)
        windowMenu.addItem(withTitle: minimize, action: #selector(NSWindow.miniaturize(_:)), keyEquivalent: "m")
        windowMenu.addItem(withTitle: zoom, action: #selector(NSWindow.zoom(_:)), keyEquivalent: "")
        windowItem.submenu = windowMenu
        NSApp.windowsMenu = windowMenu

        NSApp.mainMenu = mainMenu
    }

    // MARK: 窗口

    private func screenContainingMouse() -> NSScreen? {
        let p = NSEvent.mouseLocation
        return NSScreen.screens.first { $0.frame.contains(p) } ?? NSScreen.main
    }

    private func screenContaining(_ rect: NSRect) -> NSScreen? {
        NSScreen.screens.first { $0.visibleFrame.intersects(rect) } ?? NSScreen.main
    }

    private func buildWindow() {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        let uc = WKUserContentController()
        uc.add(self, name: "shell")
        config.userContentController = uc

        let web = DraggableWebView(frame: .zero, configuration: config)
        web.autoresizingMask = [.width, .height]
        web.navigationDelegate = self
        web.uiDelegate = self
        if #available(macOS 13.3, *) { web.isInspectable = true }
        webView = web

        let screenFrame = NSScreen.main?.visibleFrame ?? NSRect(x: 0, y: 0, width: 1280, height: 900)
        let defaultWidth = min(1280, screenFrame.width - 40)
        let defaultHeight = min(860, screenFrame.height - 40)
        let container = NSView(frame: NSRect(x: 0, y: 0, width: defaultWidth, height: defaultHeight))
        container.autoresizingMask = [.width, .height]
        web.frame = container.bounds
        container.addSubview(web)
        let handle = DragHandleView(frame: .zero)
        handle.isHidden = true
        handle.onExpand = { [weak self] in self?.expandFromTab() }
        handle.onPin = { [weak self] in self?.togglePin() }
        container.addSubview(handle)
        dragHandle = handle

        let win = MainWindow(
            contentRect: NSRect(x: 0, y: 0, width: defaultWidth, height: defaultHeight),
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        win.title = "adhd-me"
        win.minSize = NSSize(width: 340, height: 420)
        win.contentView = container
        win.isReleasedWhenClosed = false
        win.delegate = self
        win.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]

        if let saved = UserDefaults.standard.string(forKey: frameKey) {
            let rect = NSRectFromString(saved)
            if rect.width >= 340, rect.height >= 420 {
                let restoredScreen = screenContaining(rect)
                let visible = restoredScreen?.visibleFrame ?? screenFrame
                var f = rect
                f.size.width = min(rect.width, visible.width - 20)
                f.size.height = min(rect.height, visible.height - 20)
                f.origin.x = max(visible.minX, min(f.origin.x, visible.maxX - f.size.width))
                f.origin.y = max(visible.minY, min(f.origin.y, visible.maxY - f.size.height))
                win.setFrame(f, display: false)
            } else {
                win.center()
            }
        } else {
            win.center()
        }

        window = win
    }

    func windowDidMove(_ notification: Notification) {
        saveFrameIfNeeded()
        guard tabMode, !isSnapping else { return }
        snapTimer?.invalidate()
        snapTimer = Timer.scheduledTimer(withTimeInterval: 0.35, repeats: false) { [weak self] _ in
            guard let self, self.tabMode, let window = self.window else { return }
            let screen = self.screenContainingMouse()
            let vf = screen?.visibleFrame ?? NSRect(x: 0, y: 0, width: 1440, height: 900)
            self.applyTabEdge(self.edgeForMouse(NSEvent.mouseLocation, in: vf), to: window, in: vf, animated: true)
        }
    }
    func windowDidResize(_ notification: Notification) {
        saveFrameIfNeeded()
        if !tabMode { syncWebFrame() }
    }

    private func saveFrameIfNeeded() {
        guard !miniMode, !tabMode, let window else { return }
        UserDefaults.standard.set(NSStringFromRect(window.frame), forKey: frameKey)
    }

    @objc private func exportPDF() {
        guard let web = webView else { return }
        web.evaluateJavaScript("document.body.classList.add('print-mode')") { _, _ in
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) {
                web.evaluateJavaScript("document.documentElement.scrollHeight") { value, _ in
                    let height = (value as? NSNumber)?.doubleValue ?? Double(web.bounds.height)
                    let config = WKPDFConfiguration()
                    config.rect = CGRect(x: 0, y: 0, width: web.bounds.width, height: max(web.bounds.height, CGFloat(height)))
                    web.createPDF(configuration: config) { result in
                        web.evaluateJavaScript("document.body.classList.remove('print-mode')")
                        DispatchQueue.main.async {
                            guard case .success(let data) = result else { return }
                            let panel = NSSavePanel()
                            panel.nameFieldStringValue = "adhd-me.pdf"
                            panel.allowedContentTypes = [.pdf]
                            if panel.runModal() == .OK, let url = panel.url {
                                try? data.write(to: url)
                            }
                        }
                    }
                }
            }
        }
    }

    @objc private func toggleMini() {
        if tabMode { expandFromTab(); return }
        guard let window else { return }
        miniMode.toggle()

        if miniMode {
            normalFrame = window.frame
            window.level = .floating
            let screen = window.screen ?? NSScreen.main
            let vf = screen?.visibleFrame ?? NSRect(x: 0, y: 0, width: 1400, height: 900)
            let w: CGFloat = 360
            let h: CGFloat = min(560, vf.height - 24)
            let frame = NSRect(x: vf.maxX - w - 12, y: vf.minY + 12, width: w, height: h)
            window.setFrame(frame, display: true, animate: true)
            window.title = zh ? "adhd-me · 迷你" : "adhd-me · Mini"
        } else {
            window.level = .normal
            if let f = normalFrame {
                window.setFrame(f, display: true, animate: true)
            }
            normalFrame = nil
            window.title = "adhd-me"
        }

        webView?.evaluateJavaScript("document.body.classList.toggle('mini', \(miniMode))")
    }

    private func tabSize(for edge: String) -> NSSize {
        return (edge == "top" || edge == "bottom") ? NSSize(width: 250, height: 56) : NSSize(width: 56, height: 250)
    }

    private func autoTabEdge(for frame: NSRect, in vf: NSRect) -> String {
        let top = abs(vf.maxY - frame.maxY)
        return top < 30 ? "top" : "left"
    }

    private func edgeForMouse(_ point: NSPoint, in vf: NSRect) -> String {
        let distances: [(String, CGFloat)] = [
            ("left", point.x - vf.minX),
            ("right", vf.maxX - point.x),
            ("top", vf.maxY - point.y),
            ("bottom", point.y - vf.minY)
        ]
        return distances.min(by: { $0.1 < $1.1 })?.0 ?? "left"
    }

    private func nearestEdge(for frame: NSRect, in vf: NSRect) -> String {
        let distances: [(String, CGFloat)] = [
            ("left", abs(frame.minX - vf.minX)),
            ("right", abs(vf.maxX - frame.maxX)),
            ("top", abs(vf.maxY - frame.maxY)),
            ("bottom", abs(frame.minY - vf.minY))
        ]
        return distances.min(by: { $0.1 < $1.1 })?.0 ?? "left"
    }

    private func layoutTabHandle(_ edge: String) {
        guard let handle = dragHandle, let content = window?.contentView else { return }
        let b = content.bounds
        handle.frame = b
        handle.autoresizingMask = [.width, .height]
        if edge == "left" || edge == "right" {
            handle.pinRegion = NSRect(x: 0, y: 0, width: b.width, height: 56)
        } else {
            handle.pinRegion = NSRect(x: max(0, b.width - 110), y: 0, width: 110, height: b.height)
        }
    }

    private func applyTabEdge(_ edge: String, to window: NSWindow, in vf: NSRect, animated: Bool) {
        let size = tabSize(for: edge)
        let f = window.frame
        let midX = min(max(f.midX - size.width / 2, vf.minX), vf.maxX - size.width)
        let midY = min(max(f.midY - size.height / 2, vf.minY), vf.maxY - size.height)
        let origin: NSPoint
        switch edge {
        case "right": origin = NSPoint(x: vf.maxX - size.width, y: midY)
        case "top": origin = NSPoint(x: midX, y: vf.maxY - size.height)
        case "bottom": origin = NSPoint(x: midX, y: vf.minY)
        default: origin = NSPoint(x: vf.minX, y: midY)
        }
        let target = NSRect(origin: origin, size: size)
        tabEdge = edge
        UserDefaults.standard.set(edge, forKey: "AdhdMeTabEdge")
        guard !window.frame.equalTo(target) else {
            layoutTabHandle(edge)
            applyTabPinToWeb()
            return
        }
        isSnapping = true
        window.setFrame(target, display: true, animate: animated)
        isSnapping = false
        layoutTabHandle(edge)
        syncWebFrame()
        applyTabPinToWeb()
    }

    @objc private func toggleTab() {
        if tabMode { expandFromTab() } else { collapseToTab() }
    }

    @objc private func togglePin() {
        tabPinned.toggle()
        UserDefaults.standard.set(tabPinned, forKey: "AdhdMeTabPinned")
        pinItem?.state = tabPinned ? .on : .off
        if tabMode {
            window?.level = tabPinned ? .floating : .normal
            applyTabPinToWeb()
        }
    }

    private func updatePinRegionFromWeb() {
        guard tabMode, let handle = dragHandle else { return }
        let js = "(function(){var e=document.getElementById('tab-pin');if(!e)return '';var r=e.getBoundingClientRect();return JSON.stringify({x:r.x,y:r.y,w:r.width,h:r.height,ih:innerHeight});})()"
        webView?.evaluateJavaScript(js) { result, _ in
            guard let s = result as? String,
                  let data = s.data(using: .utf8),
                  let obj = try? JSONSerialization.jsonObject(with: data),
                  let d = obj as? [String: Any],
                  let x = d["x"] as? Double, let y = d["y"] as? Double,
                  let w = d["w"] as? Double, let h = d["h"] as? Double, let ih = d["ih"] as? Double else { return }
            let pad: CGFloat = 6
            handle.pinRegion = NSRect(
                x: max(0, CGFloat(x) - pad),
                y: max(0, CGFloat(ih - y - h) - pad),
                width: CGFloat(w) + pad * 2,
                height: CGFloat(h) + pad * 2
            )
        }
    }

    private func applyTabPinToWeb() {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) { [weak self] in self?.updatePinRegionFromWeb() }
        let pinned = tabPinned ? "true" : "false"
        let edge = tabEdge.isEmpty ? "left" : tabEdge
        webView?.evaluateJavaScript("document.body.classList.remove('mini','tab-left','tab-right','tab-top','tab-bottom'); document.body.classList.add('tab','tab-\(edge)'); document.body.classList.toggle('tab-pinned', \(pinned)); var b=document.getElementById('tab-pin'); if(b) b.setAttribute('aria-pressed', '\(pinned)');")
    }

    private func collapseToTab() {
        guard !tabMode, let window, let web = webView else { return }
        if miniMode {
            miniMode = false
            if let f = normalFrame { window.setFrame(f, display: false) }
            normalFrame = nil
            window.level = .normal
        }
        expandFrame = window.frame
        tabMode = true
        window.styleMask = [.borderless]
        window.level = tabPinned ? .floating : .normal
        window.isMovableByWindowBackground = false
        (web as? DraggableWebView)?.allowsWindowDrag = false
        dragHandle?.isHidden = false
        let screen = screenContaining(window.frame)
        let vf = screen?.visibleFrame ?? NSRect(x: 0, y: 0, width: 1440, height: 900)
        let edge = tabEdge.isEmpty ? autoTabEdge(for: window.frame, in: vf) : tabEdge
        applyTabEdge(edge, to: window, in: vf, animated: true)
        window.orderFrontRegardless()
        applyTabPinToWeb()
        syncWebFrame()
        shellLog("collapse to side tab")
    }

    private func expandFromTab() {
        guard tabMode, let window, let web = webView else { return }
        tabMode = false
        window.styleMask = [.titled, .closable, .miniaturizable, .resizable]
        window.title = "adhd-me"
        window.level = .normal
        window.isMovableByWindowBackground = false
        if let f = expandFrame {
            window.setFrame(f, display: true, animate: true)
        } else {
            window.center()
        }
        (web as? DraggableWebView)?.allowsWindowDrag = false
        dragHandle?.isHidden = true
        syncWebFrame()
        expandFrame = nil
        snapTimer?.invalidate()
        window.makeKeyAndOrderFront(nil)
        web.evaluateJavaScript("document.body.classList.remove('mini','tab','tab-pinned','tab-left','tab-right','tab-top','tab-bottom')")
        shellLog("expand from side tab")
    }

    private func syncWebFrame() {
        guard let window, let web = webView, let content = window.contentView else { return }
        web.frame = content.bounds
    }


    // MARK: 本地服务

    private func startServer() {
        let srv = LocalServer(root: siteDir)
        srv.onReady = { [weak self] port in
            DispatchQueue.main.async {
                self?.port = port
                self?.loadSite()
            }
        }
        srv.onFail = { [weak self] in
            DispatchQueue.main.async {
                let zh = self?.zh ?? true
                let alert = NSAlert()
                alert.messageText = zh ? "adhd-me 无法启动本地服务" : "adhd-me could not start its local server"
                alert.informativeText = zh
                    ? "端口 17865 被占用。请关闭占用该端口的程序，或先退出已打开的 adhd-me，再重试。"
                    : "Port 17865 is in use. Quit the app using it, or quit the other adhd-me instance, then try again."
                alert.addButton(withTitle: zh ? "退出" : "Quit")
                alert.runModal()
                NSApp.terminate(nil)
            }
        }
        srv.start()
        server = srv
    }

    private func saveFile(_ dict: [String: Any]) {
        let name = (dict["filename"] as? String) ?? "adhd-me.txt"
        let text = (dict["text"] as? String) ?? ""
        let mime = (dict["mime"] as? String) ?? ""
        let panel = NSSavePanel()
        panel.nameFieldStringValue = name
        if mime.contains("json") { panel.allowedContentTypes = [.json] }
        else if mime.contains("markdown") { panel.allowedContentTypes = [.plainText] }
        guard panel.runModal() == .OK, let url = panel.url else { return }
        do {
            try text.write(to: url, atomically: true, encoding: .utf8)
        } catch {
            shellLog("save failed: \(error)")
        }
    }

    private func loadSite() {
        guard port != 0, let web = webView else { return }
        var request = URLRequest(url: URL(string: "http://127.0.0.1:\(port)/index.html")!)
        request.cachePolicy = .reloadIgnoringLocalCacheData
        web.load(request)
    }

    // MARK: 网页 -> 外壳

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "shell" {
            if let body = message.body as? String {
                if body == "mini" { toggleMini() }
                else if body == "collapse" { collapseToTab() }
                else if body == "expand" { expandFromTab() }
                else if body == "pin" { togglePin() }
            } else if let dict = message.body as? [String: Any], let cmd = dict["cmd"] as? String {
                if cmd == "save" { saveFile(dict) }
                else if cmd == "pdf" { exportPDF() }
            }
        }
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        if !flag {
            window?.makeKeyAndOrderFront(nil)
        }
        return true
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        shellLog("web didFinish")
        webView.evaluateJavaScript("document.body.classList.toggle('mini', \(miniMode))") { _, _ in }
        if tabMode { applyTabPinToWeb() }
    }
}

// MARK: - 网页 alert / confirm

extension AppDelegate {
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let panel = NSAlert()
        panel.messageText = message
        panel.addButton(withTitle: zh ? "确定" : "OK")
        panel.runModal()
        completionHandler()
    }

    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel()
        panel.allowsMultipleSelection = parameters.allowsMultipleSelection
        panel.canChooseDirectories = false
        panel.canChooseFiles = true
        if panel.runModal() == .OK { completionHandler(panel.urls) } else { completionHandler(nil) }
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let panel = NSAlert()
        panel.messageText = message
        panel.addButton(withTitle: zh ? "确定" : "OK")
        panel.addButton(withTitle: zh ? "取消" : "Cancel")
        completionHandler(panel.runModal() == .alertFirstButtonReturn)
    }
}

// MARK: - 启动

let app = NSApplication.shared
app.setActivationPolicy(.regular)
let delegate = AppDelegate()
app.delegate = delegate
app.run()
