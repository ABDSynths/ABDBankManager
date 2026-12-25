/**
 * ABD Bank Manager — Bridge Manager
 * Detects and connects to C++ backend via Plugin Host (Iframe/Parent), CHOC Native Bridge, WebView2, or falls back to mock
 */

import { paramStore } from "../store/paramStore.js";
import { PARENT_BRIDGE_EVENTS, dispatchBridgeMessage, buildMockBridgeReply } from "./bridgeProtocol.js";

function findWindowGlobal(key) {
  if (typeof window === "undefined") return undefined;
  return window[key] || (typeof window.parent !== "undefined" && window.parent !== window && window.parent[key]);
}

class BridgeManager {
  constructor() {
    this.type = "mock";
    this.connected = false;
    this.listeners = new Map();
    this._nativeEventId = "abdBankManagerMessage";
    this._boundNativeHandler = null;
    this._boundWebViewHandler = null;
    this._parentBridgeHandlers = null;
    this._init();
  }

  _attachParentBridge(parentBridge) {
    this.type = "plugin-host";
    this._parentBridge = parentBridge;
    this.connected = true;
    if (typeof parentBridge.on === "function" && !this._parentBridgeHandlers) {
      this._parentBridgeHandlers = {};
      for (const event of PARENT_BRIDGE_EVENTS) {
        const handler = (data) => this._handleMessage({ action: event, data });
        this._parentBridgeHandlers[event] = handler;
        parentBridge.on(event, handler);
      }
    }
    console.log("[Bridge] Plugin Host bridge connected");
  }

  ensureParentBridge() {
    if (this.type === "plugin-host" && this._parentBridge) return true;
    const parentBridge = findWindowGlobal("__synthBridge");
    if (parentBridge) {
      this._attachParentBridge(parentBridge);
      return true;
    }
    return false;
  }

  _init() {
    const parentBridge = findWindowGlobal("__synthBridge");
    const nativeBridge = findWindowGlobal("__ABD_NATIVE_BRIDGE__");

    if (parentBridge) {
      this._attachParentBridge(parentBridge);
    } else if (
      nativeBridge &&
      typeof nativeBridge.addEventListener === "function" &&
      typeof nativeBridge.send === "function"
    ) {
      this.type = "native";
      this._nativeEventId = "abdBankManagerMessage";
      this._boundNativeHandler = (message) => this._handleMessage(message);
      nativeBridge.addEventListener(this._nativeEventId, this._boundNativeHandler);
      this.connected = true;
      console.log("[Bridge] CHOC Native bridge connected");
    } else if (window.chrome && window.chrome.webview) {
      this.type = "webview2";
      this._boundWebViewHandler = (e) => this._handleMessage(e.data);
      window.chrome.webview.addEventListener("message", this._boundWebViewHandler);
      this.connected = true;
      console.log("[Bridge] WebView2 connected");
    } else {
      this.type = "mock";
      this.connected = false;
      console.log("[Bridge] Mock mode (standalone)");
    }
  }

  send(action, data = {}) {
    this.ensureParentBridge();
    const msg = { action, ...data, timestamp: Date.now() };

    if (this.type === "plugin-host" && this._parentBridge) {
      if (typeof this._parentBridge.send === "function") {
        this._parentBridge.send(action, data);
      }
      return;
    }

    if (this.type === "native" && window.__ABD_NATIVE_BRIDGE__) {
      window.__ABD_NATIVE_BRIDGE__.send(msg);
      return;
    }

    if (this.type === "webview2" && window.chrome?.webview) {
      window.chrome.webview.postMessage(msg);
      return;
    }

    if (this.type === "mock") {
      console.log("[Bridge:mock] Send:", msg);
      this._mockResponse(msg);
    }
  }

  _handleMessage(msg) {
    dispatchBridgeMessage(msg, {
      paramStore,
      emit: (action, data) => this._emit(action, data),
    });
  }

  on(action, callback) {
    if (!this.listeners.has(action)) {
      this.listeners.set(action, new Set());
    }
    this.listeners.get(action).add(callback);
    return () => this.listeners.get(action)?.delete(callback);
  }

  _emit(action, data) {
    const set = this.listeners.get(action);
    if (set) {
      for (const cb of set) {
        try {
          cb(data);
        } catch (e) {
          console.error(`[Bridge] Listener error for ${action}:`, e);
        }
      }
    }
  }

  destroy() {
    if (this.type === "native" && window.__ABD_NATIVE_BRIDGE__ && this._boundNativeHandler) {
      window.__ABD_NATIVE_BRIDGE__.removeEventListener(this._nativeEventId, this._boundNativeHandler);
      this._boundNativeHandler = null;
    }
    if (this.type === "webview2" && window.chrome?.webview && this._boundWebViewHandler) {
      window.chrome.webview.removeEventListener("message", this._boundWebViewHandler);
      this._boundWebViewHandler = null;
    }
    if (this.type === "plugin-host" && this._parentBridge && this._parentBridgeHandlers) {
      if (typeof this._parentBridge.off === "function") {
        for (const [event, handler] of Object.entries(this._parentBridgeHandlers)) {
          this._parentBridge.off(event, handler);
        }
      }
      this._parentBridgeHandlers = null;
    }
    this.listeners.clear();
    this.connected = false;
    this.type = "mock";
    console.log("[Bridge] Destroyed, all listeners cleaned up");
  }

  _mockResponse(msg) {
    const reply = buildMockBridgeReply(msg);
    if (reply) {
      setTimeout(() => this._handleMessage(reply), 10);
    }
  }
}

export const bridge = new BridgeManager();

// Clean up on page unload (guard also covers minimal window shims in tests
// and embedded hosts that lack addEventListener)
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("beforeunload", () => {
    bridge.destroy();
  });
}
