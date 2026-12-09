// 我的本子 · macOS 菜单栏版
//
// 点菜单栏上的小图标，弹出一张纸（内嵌本网站的浮窗）。
// 网站文件由本机一个只监听 127.0.0.1 的极简 HTTP 服务提供，
// 这样浏览器的 localStorage 能稳定保存。
//
// 编译：mac/build.sh

import Cocoa
import WebKit
import Network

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

// MARK: - 极简静态文件服务器

final class LocalServer {
    private let root: URL
    private let queue = DispatchQueue(label: "adhdme.local.server")
    private var listener: NWListener?
    private let candidates: [UInt16] = [17865, 17866, 17867, 17868, 17869]
    private var index = 0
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
            guard fileURL.path.hasPrefix(rootPath) else {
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

// MARK: - 能接收键盘的浮窗

final class PlannerPanel: NSPanel {
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { false }
}

// MARK: - App

final class AppDelegate: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    private var statusItem: NSStatusItem?
    private var panel: PlannerPanel?
    private var webView: WKWebView?
    private var server: LocalServer?
    private var siteDir = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
    private var port: UInt16 = 0
    private var pendingCommand: String?

    private func log(_ message: String) {
        shellLog(message)
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        siteDir = AppDelegate.resolveSiteDir()
        log("launch, site=\(siteDir.path)")
        pendingCommand = AppDelegate.takeCommandFile()
        buildStatusItem()
        log("status item built")
        buildPanel()
        log("panel built")
        startServer()
        log("startServer called")

        NotificationCenter.default.addObserver(
            forName: NSApplication.didResignActiveNotification,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            guard let self, let panel = self.panel, panel.isVisible else { return }
            if panel.isKeyWindow { self.hidePanel() }
        }

        if CommandLine.arguments.contains("--show") {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { [weak self] in
                self?.showPanel()
            }
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        false
    }

    // MARK: 网站目录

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

    static func takeCommandFile() -> String? {
        let url = URL(fileURLWithPath: "/tmp/adhdme-shell-cmd")
        guard let text = try? String(contentsOf: url, encoding: .utf8) else { return nil }
        try? FileManager.default.removeItem(at: url)
        return text.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    // MARK: 菜单栏图标

    private func buildStatusItem() {
        let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        if let button = item.button {
            if let img = NSImage(systemSymbolName: "note.text", accessibilityDescription: "我的本子") {
                img.isTemplate = true
                button.image = img
            } else {
                button.title = "本"
            }
            button.toolTip = "我的本子"
            button.target = self
            button.action = #selector(statusItemClicked(_:))
            button.sendAction(on: [.leftMouseUp, .rightMouseUp])
        }
        statusItem = item
    }

    @objc private func statusItemClicked(_ sender: Any?) {
        if let event = NSApp.currentEvent, event.type == .rightMouseUp {
            showContextMenu()
        } else {
            togglePanel()
        }
    }

    private func showContextMenu() {
        let menu = NSMenu()
        let openItem = NSMenuItem(title: "打开本子", action: #selector(showPanelAction), keyEquivalent: "")
        let reloadItem = NSMenuItem(title: "重新载入", action: #selector(reloadAction), keyEquivalent: "")
        let quitItem = NSMenuItem(title: "退出", action: #selector(quitAction), keyEquivalent: "")
        [openItem, reloadItem, quitItem].forEach { $0.target = self }
        menu.addItem(openItem)
        menu.addItem(reloadItem)
        menu.addItem(.separator())
        menu.addItem(quitItem)
        statusItem?.menu = menu
        statusItem?.button?.performClick(nil)
        statusItem?.menu = nil
    }

    @objc private func showPanelAction() { showPanel() }
    @objc private func quitAction() { NSApp.terminate(nil) }

    @objc private func reloadAction() {
        guard port != 0, let web = webView else { return }
        web.load(URLRequest(url: URL(string: "http://127.0.0.1:\(port)/index.html")!))
    }

    // MARK: 浮窗

    private func buildPanel() {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        let uc = WKUserContentController()
        uc.add(self, name: "shell")
        config.userContentController = uc

        let web = WKWebView(frame: .zero, configuration: config)
        web.setValue(false, forKey: "drawsBackground")
        web.autoresizingMask = [.width, .height]
        web.navigationDelegate = self
        if #available(macOS 13.3, *) { web.isInspectable = true }
        webView = web

        let container = NSView(frame: NSRect(x: 0, y: 0, width: 1000, height: 800))
        container.wantsLayer = true
        container.layer?.cornerRadius = 14
        container.layer?.masksToBounds = true
        container.layer?.backgroundColor = NSColor.clear.cgColor
        web.frame = container.bounds
        container.addSubview(web)

        let p = PlannerPanel(
            contentRect: NSRect(x: 0, y: 0, width: 1000, height: 800),
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )
        p.isOpaque = false
        p.backgroundColor = .clear
        p.hasShadow = true
        p.level = .floating
        p.isFloatingPanel = true
        p.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
        p.hidesOnDeactivate = false
        p.contentView = container
        panel = p
    }

    private func startServer() {
        let srv = LocalServer(root: siteDir)
        srv.onReady = { [weak self] port in
            DispatchQueue.main.async {
                self?.log("server ready on \(port)")
                self?.port = port
                self?.loadSite()
                self?.log("loadSite called")
            }
        }
        srv.onFail = { [weak self] in
            DispatchQueue.main.async {
                self?.log("server failed to start")
                self?.webView?.loadHTMLString(
                    "<html><body style='font:16px -apple-system;padding:30px'>本地服务启动失败，请重新打开。</body></html>",
                    baseURL: nil
                )
            }
        }
        srv.start()
        server = srv
    }

    private func loadSite() {
        guard port != 0, let web = webView else { return }
        web.load(URLRequest(url: URL(string: "http://127.0.0.1:\(port)/index.html")!))
    }

    private func positionPanel() {
        guard let p = panel, let screen = NSScreen.main else { return }
        let vf = screen.visibleFrame
        let w = min(1280, vf.width - 32)
        let h = min(860, vf.height - 32)
        p.setContentSize(NSSize(width: w, height: h))
        p.setFrameOrigin(NSPoint(x: vf.maxX - w - 16, y: vf.maxY - h - 10))
    }

    @objc private func togglePanel() {
        if let p = panel, p.isVisible { hidePanel() } else { showPanel() }
    }

    func showPanel() {
        guard let p = panel, let web = webView else { return }
        if web.url == nil, port != 0 { loadSite() }
        positionPanel()
        p.alphaValue = 0
        p.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        NSAnimationContext.runAnimationGroup { ctx in
            ctx.duration = 0.18
            ctx.timingFunction = CAMediaTimingFunction(name: .easeOut)
            p.animator().alphaValue = 1
        }
    }

    func hidePanel() {
        guard let p = panel, p.isVisible else { return }
        NSAnimationContext.runAnimationGroup({ ctx in
            ctx.duration = 0.12
            p.animator().alphaValue = 0
        }, completionHandler: {
            p.orderOut(nil)
            p.alphaValue = 1
        })
    }

    // MARK: 网页 -> 外壳

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "shell", let body = message.body as? String, body == "hide" {
            hidePanel()
        }
    }

    // MARK: 自检（--selftest）

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        log("web didFinish")
        if let cmd = pendingCommand, cmd.hasPrefix("storagetest=") {
            let mode = String(cmd.dropFirst("storagetest=".count))
            pendingCommand = nil
            let js = mode == "write"
                ? "localStorage.setItem('adhdme.storagetest','ok'); localStorage.getItem('adhdme.storagetest')"
                : "localStorage.getItem('adhdme.storagetest')"
            webView.evaluateJavaScript(js) { result, error in
                shellLog("STORAGETEST \(mode): \(String(describing: result)) err=\(error?.localizedDescription ?? "nil")")
                NSApp.terminate(nil)
            }
            return
        }
        guard CommandLine.arguments.contains("--selftest") else { return }
        webView.evaluateJavaScript(
            "JSON.stringify({title:document.title,hasTime:!!document.querySelector('.sec-time'),paper:!!document.getElementById('paper'),body:(document.body&&document.body.innerText||'').slice(0,60)})"
        ) { result, error in
            print("SELFTEST:", result ?? "nil", error?.localizedDescription ?? "")
            NSApp.terminate(nil)
        }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        log("web didFail: \(error.localizedDescription)")
        print("NAV FAIL:", error.localizedDescription)
        if CommandLine.arguments.contains("--selftest") { NSApp.terminate(nil) }
    }
}

// MARK: - 启动

let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let delegate = AppDelegate()
app.delegate = delegate
app.run()
