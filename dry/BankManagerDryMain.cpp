#include "BanksWorkspaceService.h"
#include "DryMidiBridge.h"

#include <choc/gui/choc_DesktopWindow.h>
#include <choc/gui/choc_MessageLoop.h>
#include <choc/gui/choc_WebView.h>

#include <filesystem>
#include <fstream>
#include <string>

#ifdef _WIN32
#include <windows.h>
#endif

namespace
{

std::string getMimeType(const std::filesystem::path& p)
{
    const auto ext = p.extension().string();
    if (ext == ".html" || ext == ".htm") return "text/html; charset=utf-8";
    if (ext == ".js" || ext == ".mjs") return "application/javascript; charset=utf-8";
    if (ext == ".css") return "text/css; charset=utf-8";
    if (ext == ".json") return "application/json; charset=utf-8";
    if (ext == ".svg") return "image/svg+xml";
    if (ext == ".png") return "image/png";
    if (ext == ".webp") return "image/webp";
    if (ext == ".jpg" || ext == ".jpeg") return "image/jpeg";
    if (ext == ".woff") return "font/woff";
    if (ext == ".woff2") return "font/woff2";
    if (ext == ".wasm") return "application/wasm";
    return "application/octet-stream";
}

std::string normalizeRelPath(std::string raw)
{
    if (const auto q = raw.find('?'); q != std::string::npos) raw.resize(q);
    if (const auto h = raw.find('#'); h != std::string::npos) raw.resize(h);
    if (raw.empty() || raw == "/") return "index.html";
    if (raw.front() == '/') raw.erase(raw.begin());
    return raw.empty() ? "index.html" : raw;
}

std::string extractJsonString(const std::string& json, const std::string& key)
{
    const auto pat = "\"" + key + "\"";
    auto pos       = json.find(pat);
    if (pos == std::string::npos) return {};
    pos = json.find(':', pos + pat.size());
    if (pos == std::string::npos) return {};
    pos = json.find('"', pos + 1);
    if (pos == std::string::npos) return {};
    auto end = pos + 1;
    while (end < json.size() && json[end] != '"')
    {
        if (json[end] == '\\' && end + 1 < json.size()) ++end;
        ++end;
    }
    return json.substr(pos + 1, end - pos - 1);
}

constexpr const char* kNativeBridgeInitScript = R"JS(
(() => {
  if (window.__ABD_NATIVE_BRIDGE__) return;
  const listeners = new Map();
  window.__ABD_NATIVE_DISPATCH__ = (msg) => {
    const set = listeners.get('abdBankManagerMessage');
    if (!set) return;
    for (const fn of Array.from(set)) {
      try { fn(msg); } catch (e) { console.error('[NativeBridge] listener error:', e); }
    }
  };
  window.__ABD_NATIVE_BRIDGE__ = {
    addEventListener: (ev, fn) => {
      if (typeof fn !== 'function') return;
      if (!listeners.has(ev)) listeners.set(ev, new Set());
      listeners.get(ev).add(fn);
    },
    removeEventListener: (ev, fn) => listeners.get(ev)?.delete(fn),
    send: (msg) => window.abdBankHostSend?.(typeof msg === 'string' ? msg : JSON.stringify(msg ?? {}))
  };
})();
)JS";

void emitToWebView(choc::ui::WebView* webview, const std::string& jsonMsg)
{
    if (webview == nullptr) return;
    choc::messageloop::postMessage([webview, jsonMsg] {
        webview->evaluateJavascript("window.__ABD_NATIVE_DISPATCH__?.(" + jsonMsg + ");", {});
    });
}

#ifdef _WIN32
void applyWin32WindowIcon(HWND hwnd) noexcept
{
    if (hwnd == nullptr) return;
    struct FindCtx
    {
        HICON bigIcon{nullptr};
        HICON smallIcon{nullptr};
    } ctx{};
    EnumResourceNamesW(GetModuleHandleW(nullptr), RT_GROUP_ICON, [](HMODULE hMod, LPCWSTR, LPWSTR lpName, LONG_PTR lParam) -> BOOL {
            auto* c = reinterpret_cast<FindCtx*>(lParam);
            c->bigIcon = static_cast<HICON>(LoadImageW(hMod, lpName, IMAGE_ICON,
                GetSystemMetrics(SM_CXICON), GetSystemMetrics(SM_CYICON), LR_DEFAULTCOLOR | LR_SHARED));
            c->smallIcon = static_cast<HICON>(LoadImageW(hMod, lpName, IMAGE_ICON,
                GetSystemMetrics(SM_CXSMICON), GetSystemMetrics(SM_CYSMICON), LR_DEFAULTCOLOR | LR_SHARED));
            return FALSE; }, reinterpret_cast<LONG_PTR>(&ctx));
    if (ctx.bigIcon != nullptr)
        SendMessageW(hwnd, WM_SETICON, ICON_BIG, reinterpret_cast<LPARAM>(ctx.bigIcon));
    if (ctx.smallIcon != nullptr)
        SendMessageW(hwnd, WM_SETICON, ICON_SMALL, reinterpret_cast<LPARAM>(ctx.smallIcon));
}
#endif

} // namespace

#ifdef _WIN32
int WINAPI WinMain(HINSTANCE, HINSTANCE, LPSTR, int)
#else
int main()
#endif
{
    choc::ui::setWindowsDPIAwareness();

    choc::ui::DesktopWindow window({100, 80, 1180, 760});
    window.setWindowTitle("ABDBankManager");
#ifdef _WIN32
    applyWin32WindowIcon(static_cast<HWND>(window.getWindowHandle()));
#endif
    window.setResizable(true);
    window.setMinimumSize(720, 480);
    window.windowClosed = [] {
        choc::messageloop::stop();
    };

    const auto distDir = std::filesystem::weakly_canonical(std::filesystem::path(ABDBANKMANAGER_WEBUI_DIST_DIR));
    abd::bankmanager::dry::DryMidiBridge midiBridge;
    abd::plugin::BanksWorkspaceService workspaceService;
    choc::ui::WebView* webviewPtr = nullptr;

    choc::ui::WebView::Options opts;
    opts.enableDebugMode      = true;
    opts.enableDebugInspector = true;
    opts.customSchemeURI      = "https://abd.local";
    opts.fetchResource        = [distDir](const std::string& rawPath) -> std::optional<choc::ui::WebView::Options::Resource> {
        const auto rel = normalizeRelPath(rawPath);
        if (rel.find("..") != std::string::npos) return std::nullopt;
        const auto fullPath = distDir / std::filesystem::u8path(rel);
        std::ifstream ifs(fullPath, std::ios::binary);
        if (!ifs) return std::nullopt;
        std::string bytes((std::istreambuf_iterator<char>(ifs)), std::istreambuf_iterator<char>());
        return choc::ui::WebView::Options::Resource(bytes, getMimeType(fullPath));
    };

    opts.webviewIsReady = [&](choc::ui::WebView& view) {
        view.addInitScript(kNativeBridgeInitScript);
        view.bind("__abdBanksFs", [&](const choc::value::ValueView& args) -> choc::value::Value {
            if (args.isArray() && args.size() >= 1)
            {
                const auto method   = args[0].getWithDefault<std::string>("");
                const auto argsJson = args.size() >= 2 ? args[1].getWithDefault<std::string>("{}") : std::string("{}");
                return choc::value::createString(workspaceService.handleRpc(method, argsJson));
            }
            return choc::value::createString("{\"ok\":false,\"error\":\"Missing method\"}");
        });
        view.bind("abdBankHostSend", [&](const choc::value::ValueView& args) -> choc::value::Value {
            if (!args.isArray() || args.size() < 1) return {};
            const auto raw    = args[0].getWithDefault<std::string>("{}");
            const auto action = extractJsonString(raw, "action");
            if (action == "requestState")
            {
                const auto cfgJson   = workspaceService.getConfigJson();
                const auto banksRoot = extractJsonString(cfgJson, "banksRootDir");
                emitToWebView(&view, "{\"action\":\"hostInfo\",\"data\":{\"modelId\":\"\",\"compatibleModels\":[],\"banksRootDir\":\"" + abd::bankmanager::dry::jsonEscape(banksRoot) + "\",\"supportsNativeFs\":true,\"capabilities\":[\"multi-model\",\"hardware-syx\"]}}");
                emitToWebView(&view, "{\"action\":\"state\",\"schemaVersion\":1,\"data\":{\"version\":1,\"banks\":[],\"params\":{}}}");
            }
            else if (action == "hardware.listPorts")
            {
                emitToWebView(&view, "{\"action\":\"hardware.ports\",\"data\":" + midiBridge.listPortsJson() + "}");
            }
            else if (action == "hardware.listen")
            {
                const auto inName    = extractJsonString(raw, "device");
                const auto [ok, dev] = midiBridge.startListening(inName, [&view](const std::string& b64) {
                    emitToWebView(&view, "{\"action\":\"hardware.receive\",\"data\":{\"payload\":\"" + abd::bankmanager::dry::jsonEscape(b64) + "\"}}");
                });
                emitToWebView(&view, std::string("{\"action\":\"hardware.listen.ack\",\"data\":{\"listening\":") + (ok ? "true" : "false") + ",\"device\":\"" + abd::bankmanager::dry::jsonEscape(dev) + "\"}}");
            }
            else if (action == "hardware.send")
            {
                std::string err;
                const auto outName = extractJsonString(raw, "device");
                const auto payload = extractJsonString(raw, "payload");
                const auto sent    = midiBridge.sendBase64(outName, payload, err);
                if (sent > 0)
                    emitToWebView(&view, "{\"action\":\"hardware.sent\",\"data\":" + std::to_string(sent) + "}");
                else
                    emitToWebView(&view, "{\"action\":\"hardware.error\",\"data\":\"" + abd::bankmanager::dry::jsonEscape(err) + "\"}");
            }
            return {};
        });
        if (std::filesystem::exists(distDir / "index.html"))
            view.navigate("https://abd.local/?hostMode=standalone");
        else
            view.setHTML("<html><body style='font-family:sans-serif;padding:24px;'><h2>ABDBankManager</h2><p>Run npm run build:webui first.</p></body></html>");
    };

    choc::ui::WebView webview(opts);
    webviewPtr = &webview;
    window.setContent(webview.getViewHandle());
    window.toFront();
    choc::messageloop::run();
    (void)webviewPtr;
    return 0;
}
