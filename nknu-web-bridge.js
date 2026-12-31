/* NKNUBLOCK 4.0.2 Web Bridge (No-Login GitHub Pages Edition)
 * Bridges Scratch 3.0 NKNU extension HTTP calls (127.0.0.1:4444 / GO?Data=...)
 * to:
 *   1. Built-in in-browser 5016B / 4060 / 5012 / 5016A Simulator & Live Charts (BroadcastChannel)
 *   2. Optional Chrome/Edge WebSerial direct USB connection to physical NKNU Nano boards (115200 baud)
 *   3. Optional pass-through to local Windows NKNUBLOCK.exe (when toggled to 'local' mode)
 */
(function () {
  if (window.__NKNU_WEB_BRIDGE_INSTALLED__) return;
  window.__NKNU_WEB_BRIDGE_INSTALLED__ = true;

  var TRANSPORT_KEY = "nknublock_transport_mode"; // "web" | "local"
  var EEPROM_KEY = "nknublock_web_eeprom_v1";
  var SIM_CHANNEL_NAME = "nknublock-web-bridge";
  var CHART_CHANNEL_NAME = "nknublock-web-chart";

  function getTransportMode() {
    try {
      var qp = new URLSearchParams(window.location.search);
      if (qp.get("local") === "1") return "local";
      return localStorage.getItem(TRANSPORT_KEY) || "web";
    } catch (e) {
      return "web";
    }
  }

  function setTransportMode(mode) {
    try {
      localStorage.setItem(TRANSPORT_KEY, mode);
    } catch (e) {}
    updateBadgeUI();
  }

  // Shared virtual hardware state (updated live by StaticChart/NKNU5016B.html etc.)
  var simState = {
    connected: false,
    mode: "0", // "0" disconnected, "1" USB(WebSerial), "5" Simulation
    boardType: "5", // 2=4060, 3=5012, 4=5016A, 5=5016B
    hcsr04: 100,
    joyX: 512,
    joyY: 512,
    joyBtn: 0, // 1 = pressed, 0 = released (from Device4060.js JoyStickerButton)
    hall: 511,
    gy30: 400,
    temp: 26,
    humidity: 75,
    pinOutputs: {},
    eeprom: (function () {
      try {
        return JSON.parse(localStorage.getItem(EEPROM_KEY) || "{}");
      } catch (e) {
        return {};
      }
    })(),
    simIframeReady: false,
  };

  function saveEeprom() {
    try {
      localStorage.setItem(EEPROM_KEY, JSON.stringify(simState.eeprom));
    } catch (e) {}
  }

  // In-browser Chart store for StaticChart/index-websocket.html
  var charts = [];
  var chartSN = 0;

  var simChannel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(SIM_CHANNEL_NAME) : null;
  var chartChannel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHART_CHANNEL_NAME) : null;

  function broadcastCharts() {
    if (!chartChannel) return;
    chartChannel.postMessage({ type: "chart_data", payload: JSON.stringify(charts) });
  }

  if (chartChannel) {
    chartChannel.onmessage = function (ev) {
      if (ev.data && ev.data.type === "chart_hello") {
        broadcastCharts();
      }
    };
  }

  function handleSimIncomingMessage(msg) {
    if (!msg) return;
    if (msg.type === "sim_hello") {
      simState.simIframeReady = true;
      simState.connected = true;
      simState.mode = "5";
      updateBadgeUI();
      return;
    }
    if (msg.type === "sim_closed") {
      if (simState.mode === "5") {
        simState.connected = false;
        simState.mode = "0";
        updateBadgeUI();
      }
      return;
    }
    if (msg.type === "sim_sensor" && typeof msg.data === "string") {
      var line = msg.data.trim();
      var parts = line.split(/\s+/);
      var key = parts[0];
      if (key === "BoardType" && parts[1]) {
        simState.boardType = parts[1];
      } else if (key === "HCSR04" && parts[1] !== undefined) {
        var d = parseFloat(parts[1]);
        if (!isNaN(d)) simState.hcsr04 = d;
      } else if (key === "JoySticker" && parts[1]) {
        var jp = parts[1].split(",");
        if (jp.length >= 2) {
          var x = parseInt(jp[0], 10);
          var y = parseInt(jp[1], 10);
          if (!isNaN(x)) simState.joyX = x;
          if (!isNaN(y)) simState.joyY = y;
        }
        if (jp.length >= 3) {
          var b = parseInt(jp[2], 10);
          if (!isNaN(b)) simState.joyBtn = b;
        }
      } else if (key === "JoyStickerButton" && parts[1] !== undefined) {
        simState.joyBtn = parseInt(parts[1], 10) ? 1 : 0;
      } else if (key === "Hall" && parts[1] !== undefined) {
        if (parts[1].indexOf(",") === -1) {
          var hv = parseInt(parts[1], 10);
          if (!isNaN(hv)) simState.hall = hv;
        }
      } else if (key === "GY30" && parts[1] !== undefined) {
        var lux = parseFloat(parts[1]);
        if (!isNaN(lux)) simState.gy30 = lux;
      } else if (key === "Humidity" && parts[1] !== undefined) {
        var hu = parseFloat(parts[1]);
        if (!isNaN(hu)) simState.humidity = hu;
      } else if (key === "Temp" && parts[1] !== undefined) {
        var tp = parseFloat(parts[1]);
        if (!isNaN(tp)) simState.temp = tp;
      }
    }
  }

  if (simChannel) {
    simChannel.onmessage = function (ev) {
      handleSimIncomingMessage(ev.data);
    };
  }

  function sendToSimulator(cmd) {
    if (simChannel) {
      simChannel.postMessage({ type: "sim_cmd", data: cmd });
    }
  }

  // ---------------- WebSerial Manager (Optional direct USB to NKNU Nano) ----------------
  var webSerial = {
    port: null,
    writer: null,
    reader: null,
    readBuffer: "",
    pendingResolve: null,
    queue: Promise.resolve(),
    isOpen: false,

    supported: function () {
      return typeof navigator !== "undefined" && !!navigator.serial;
    },

    connect: function () {
      var self = this;
      if (!self.supported()) {
        return Promise.resolve("目前瀏覽器不支援 WebSerial，請使用最新版 Chrome / Edge，或改用「模擬」模式。");
      }
      return self
        .disconnect()
        .then(function () {
          return navigator.serial.requestPort();
        })
        .then(function (port) {
          self.port = port;
          return port.open({ baudRate: 115200 });
        })
        .then(function () {
          self.isOpen = true;
          self.writer = self.port.writable.getWriter();
          self.reader = self.port.readable.getReader();
          self.readBuffer = "";
          self._readLoop();
          simState.connected = true;
          simState.mode = "1";
          updateBadgeUI();
          // Give Arduino Nano ~1.6s to finish bootloader reset on DTR open
          return new Promise(function (resolve) {
            setTimeout(function () {
              resolve("ACK:0");
            }, 1600);
          });
        })
        .catch(function (err) {
          simState.connected = false;
          simState.mode = "0";
          updateBadgeUI();
          if (err && err.name === "NotFoundError") {
            return "已取消選擇 USB 裝置";
          }
          return "USB WebSerial 連線失敗：" + (err && err.message ? err.message : String(err));
        });
    },

    _readLoop: function () {
      var self = this;
      var decoder = new TextDecoder();
      function pump() {
        if (!self.reader || !self.isOpen) return;
        self.reader
          .read()
          .then(function (res) {
            if (res.done) return;
            if (res.value) {
              self.readBuffer += decoder.decode(res.value, { stream: true });
              var idx;
              while ((idx = self.readBuffer.indexOf("\n")) !== -1) {
                var line = self.readBuffer.slice(0, idx).replace(/\r$/, "").trim();
                self.readBuffer = self.readBuffer.slice(idx + 1);
                if (line && self.pendingResolve) {
                  var fn = self.pendingResolve;
                  self.pendingResolve = null;
                  fn(line);
                }
              }
            }
            pump();
          })
          .catch(function () {
            self.isOpen = false;
            if (simState.mode === "1") {
              simState.connected = false;
              simState.mode = "0";
              updateBadgeUI();
            }
          });
      }
      pump();
    },

    sendCommand: function (cmd) {
      var self = this;
      self.queue = self.queue.then(function () {
        if (!self.isOpen || !self.writer) return "ERR";
        return new Promise(function (resolve) {
          var timer = setTimeout(function () {
            if (self.pendingResolve) {
              self.pendingResolve = null;
              resolve(cmd.startsWith("S ") ? "OK" : "0");
            }
          }, 900);
          self.pendingResolve = function (line) {
            clearTimeout(timer);
            resolve(line);
          };
          var encoder = new TextEncoder();
          self.writer.write(encoder.encode(cmd + "\n")).catch(function () {
            clearTimeout(timer);
            self.pendingResolve = null;
            resolve("ERR");
          });
        });
      });
      return self.queue;
    },

    disconnect: function () {
      var self = this;
      self.isOpen = false;
      var p = Promise.resolve();
      if (self.reader) {
        var r = self.reader;
        self.reader = null;
        p = p.then(function () {
          return r.cancel().catch(function () {});
        });
      }
      if (self.writer) {
        var w = self.writer;
        self.writer = null;
        p = p.then(function () {
          try {
            w.releaseLock();
          } catch (e) {}
        });
      }
      if (self.port) {
        var port = self.port;
        self.port = null;
        p = p.then(function () {
          return port.close().catch(function () {});
        });
      }
      return p;
    },
  };

  // ---------------- Command Evaluator (Simulation Mode) ----------------
  function evalSimGoCommand(rawCmd) {
    var cmd = (rawCmd || "").trim();
    if (!cmd) return "OK";

    // Forward actuator commands to simulator UI
    if (cmd.startsWith("S ") || cmd.startsWith("SM ") || cmd === "Blink") {
      if (cmd.startsWith("S 32 ")) {
        var ep = cmd.split(/\s+/);
        if (ep.length >= 4) {
          simState.eeprom[ep[2]] = ep[3];
          saveEeprom();
        }
        return "OK";
      }
      if (cmd.startsWith("S 11 ")) {
        var dp = cmd.split(/\s+/);
        if (dp.length >= 4) simState.pinOutputs[dp[2]] = dp[3];
      }
      sendToSimulator(cmd);
      return "OK";
    }

    // Sensor / query commands (G ...)
    var parts = cmd.split(/\s+/);
    if (parts[0] === "GA") {
      return String(simState.hcsr04);
    }
    if (parts[0] === "G") {
      var op = parts[1];
      if (op === "1") {
        return "10,11,13,14,16,21,22,24,25,26,27,31,32,41,43,44,45,48,54:" + simState.boardType;
      }
      if (op === "10") {
        return "Arduino:4.0.2-WebSim";
      }
      if (op === "12") {
        // Digital Read: G 12 <pin> <mode: 0=INPUT_PULLUP, 1=INPUT>
        var pin = String(parts[2] || "");
        var pullMode = String(parts[3] || "0");
        if (pin === "7") {
          // 5016B / 4060 JoyStick button on D7: INPUT_PULLUP returns 0 when pressed, 1 when released
          if (pullMode === "0") return simState.joyBtn ? "0" : "1";
          return simState.joyBtn ? "1" : "0";
        }
        return simState.pinOutputs[pin] !== undefined ? String(simState.pinOutputs[pin]) : pullMode === "0" ? "1" : "0";
      }
      if (op === "14") {
        // Analog Read: A0=14 (JoyX), A1=15 (JoyY), A6=20 (Hall)
        var apin = String(parts[2] || "");
        if (apin === "14") return String(simState.joyX);
        if (apin === "15") return String(simState.joyY);
        if (apin === "20") return String(simState.hall);
        return "0";
      }
      if (op === "19") {
        // Mapped Analog Read: G 19 <pin> <min> <max>
        var mpin = String(parts[2] || "");
        var v1 = parseFloat(parts[3]);
        var v2 = parseFloat(parts[4]);
        var raw = mpin === "14" ? simState.joyX : mpin === "15" ? simState.joyY : mpin === "20" ? simState.hall : 0;
        if (isNaN(v1) || isNaN(v2)) return String(raw);
        return String(Math.round((raw / 1023) * (v2 - v1) + v1));
      }
      if (op === "24" || op === "91") {
        return String(simState.hcsr04);
      }
      if (op === "92") {
        return String(Math.round(simState.hcsr04 * 58));
      }
      if (op === "25") {
        var unit = parts[3] || "T";
        if (unit === "H") return String(simState.humidity);
        return String(simState.temp);
      }
      if (op === "26") {
        return String(simState.gy30);
      }
      if (op === "33") {
        var addr = String(parts[2] || "0");
        return simState.eeprom[addr] !== undefined ? String(simState.eeprom[addr]) : "0";
      }
      if (op === "48") {
        // PinConfig default read: 20 pin flags + boardType
        return "00000000000000000000" + simState.boardType;
      }
      return "0";
    }
    return "OK";
  }

  // ---------------- Virtual Backend Router ----------------
  function parseNknuUrl(urlStr) {
    if (!urlStr || typeof urlStr !== "string") return null;
    try {
      var u = new URL(urlStr, window.location.href);
      var isLocal4444 = (u.hostname === "127.0.0.1" || u.hostname === "localhost") && u.port === "4444";
      var isSameOriginGo =
        u.origin === window.location.origin &&
        (u.pathname.endsWith("/GO") || u.pathname.endsWith("/Go") || u.pathname.endsWith("/UDP"));
      if (isLocal4444 || isSameOriginGo) {
        return { url: u, isLocal4444: isLocal4444, isSameOriginGo: isSameOriginGo };
      }
    } catch (e) {}
    return null;
  }

  function handleWebRoute(parsed) {
    var u = parsed.url;
    var path = u.pathname;
    // Normalize subpath prefix if same-origin (e.g. /nknublock/GO -> /GO)
    if (path.endsWith("/GO") || path.endsWith("/Go")) path = "/GO";
    else if (path.endsWith("/UDP")) path = "/UDP";

    var params = u.searchParams;

    if (path === "/info") {
      return Promise.resolve({ status: 200, body: "4.0.2-Web" });
    }
    if (path === "/Activate") {
      return Promise.resolve({ status: 200, body: "1" });
    }
    if (path === "/IsConnectedWithMode") {
      return Promise.resolve({ status: 200, body: simState.connected ? simState.mode : "0" });
    }
    if (path === "/IsConnected") {
      return Promise.resolve({ status: 200, body: simState.connected ? "1" : "0" });
    }
    if (path === "/GetCOM") {
      var list = webSerial.supported()
        ? ["WebSerial (USB實體板)"]
        : ["(此瀏覽器不支援USB，請改選「模擬」)"];
      return Promise.resolve({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ COM: list }),
      });
    }
    if (path === "/ConnectSimulation") {
      return webSerial.disconnect().then(function () {
        simState.connected = true;
        simState.mode = "5";
        if (simChannel) {
          simChannel.postMessage({ type: "sim_power_on" });
        }
        updateBadgeUI();
        return { status: 200, body: "ACK:0" };
      });
    }
    if (path === "/ConnectSerialPort") {
      return webSerial.connect().then(function (res) {
        return { status: 200, body: res };
      });
    }
    if (path === "/Disconnect") {
      return webSerial.disconnect().then(function () {
        if (simState.mode === "5" && simChannel) {
          simChannel.postMessage({ type: "sim_power_off" });
        }
        simState.connected = false;
        simState.mode = "0";
        updateBadgeUI();
        return { status: 200, body: "ACK:0" };
      });
    }
    if (path === "/GO") {
      var data = params.get("Data") || "";
      if (simState.mode === "1" && webSerial.isOpen) {
        return webSerial.sendCommand(data).then(function (ans) {
          return { status: 200, body: ans };
        });
      }
      return Promise.resolve({ status: 200, body: evalSimGoCommand(data) });
    }
    if (path === "/StaticChart/Create") {
      var title = params.get("title") || "Chart";
      var ctype = params.get("CType") || "line";
      var existing = null;
      for (var i = 0; i < charts.length; i++) {
        if (charts[i].Title === title) {
          existing = charts[i];
          break;
        }
      }
      if (!existing) {
        charts.push({
          ID: "web_" + (charts.length + 1),
          CType: ctype,
          Title: title,
          XName: params.get("xname") || "",
          YName: params.get("yname") || "",
          xUnit: params.get("xunit") || "",
          Unit: params.get("unit") || "",
          ChartType: ctype,
          xAxisIsDate: parseInt(params.get("Mode") || "1", 10),
          ASC: parseInt(params.get("Sort") || "1", 10),
          Value: null,
          SN: ++chartSN,
          ColorName: "數值",
          Color: "#2b908f",
          xAxis: null,
        });
      }
      broadcastCharts();
      return Promise.resolve({ status: 200, body: "OK" });
    }
    if (path === "/StaticChart/Push") {
      var pTitle = params.get("title") || "Chart";
      for (var j = 0; j < charts.length; j++) {
        if (charts[j].Title === pTitle) {
          charts[j].Value = params.get("value");
          charts[j].xAxis = params.get("xAxis");
          if (params.get("color")) charts[j].Color = params.get("color");
          if (params.get("colorName")) charts[j].ColorName = params.get("colorName");
          charts[j].SN = ++chartSN;
          break;
        }
      }
      broadcastCharts();
      return Promise.resolve({ status: 200, body: "OK" });
    }
    if (path === "/StaticChart/Delete") {
      var dTitle = params.get("title") || "";
      charts = charts.filter(function (c) {
        return c.Title !== dTitle;
      });
      broadcastCharts();
      return Promise.resolve({ status: 200, body: "OK" });
    }
    if (path === "/ActivationServer") {
      var act = params.get("Action") || "";
      if (act === "GetIP") return Promise.resolve({ status: 200, body: "127.0.0.1" });
      return Promise.resolve({ status: 200, body: "網頁免登入版無需額外授權設定，已可直接離線與模擬使用！" });
    }
    if (path === "/UDP") {
      return Promise.resolve({ status: 200, body: "目前為純網頁免登入版（GitHub Pages）。" });
    }
    if (
      path === "/FLASHNANO" ||
      path === "/FLASHNANONew" ||
      path === "/FLASH8266" ||
      path === "/FLASH8266LowLatencyAPI" ||
      path === "/FLASH8266LowLatencyNAPI" ||
      path === "/ERASE8266" ||
      path === "/FlashFile" ||
      path === "/CompileAndFlash" ||
      path === "/compile"
    ) {
      return Promise.resolve({
        status: 200,
        body: "提示：編譯程式碼與燒錄韌體需執行 Windows 桌面版 NKNUBLOCK.exe。\n若僅需操作積木、5016B 模擬器或直接控制已燒錄韌體的實體 5016B，可於本網頁直接進行！",
      });
    }
    if (path === "/ConnectTCP" || path === "/Connect") {
      return Promise.resolve({
        status: 200,
        body: "網頁版不支援直接 TCP Socket 連線，請改選「模擬」模式或使用 Chrome/Edge「USB」WebSerial 模式，或切換為「本機 NKNUBLOCK.exe 橋接」。",
      });
    }
    return Promise.resolve({ status: 200, body: "OK" });
  }

  // ---------------- Intercept fetch ----------------
  var origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (origFetch) {
    window.fetch = function (input, init) {
      var urlStr = typeof input === "string" ? input : input && input.url ? input.url : "";
      var parsed = parseNknuUrl(urlStr);
      if (parsed) {
        if (getTransportMode() === "local") {
          if (parsed.isSameOriginGo) {
            var rewritten = "http://127.0.0.1:4444" + (parsed.url.pathname.endsWith("/UDP") ? "/UDP" : "/GO") + parsed.url.search;
            return origFetch(rewritten, init);
          }
          return origFetch(input, init);
        }
        return handleWebRoute(parsed).then(function (res) {
          return new Response(res.body, {
            status: res.status || 200,
            statusText: "OK",
            headers: { "Content-Type": res.contentType || "text/plain; charset=utf-8" },
          });
        });
      }
      return origFetch(input, init);
    };
  }

  // ---------------- Intercept XMLHttpRequest (used by axios in lib.min.js) ----------------
  var OrigXHR = window.XMLHttpRequest;
  function PatchedXHR() {
    var real = new OrigXHR();
    var intercepted = false;
    var parsedRoute = null;
    var listeners = {};

    var wrapper = {
      UNSENT: 0,
      OPENED: 1,
      HEADERS_RECEIVED: 2,
      LOADING: 3,
      DONE: 4,
      readyState: 0,
      status: 0,
      statusText: "",
      responseText: "",
      response: "",
      responseURL: "",
      responseType: "",
      timeout: 0,
      withCredentials: false,
      onreadystatechange: null,
      onload: null,
      onloadend: null,
      onerror: null,
      ontimeout: null,
      onabort: null,
      upload: real.upload,

      addEventListener: function (type, fn) {
        if (!intercepted) return real.addEventListener.apply(real, arguments);
        listeners[type] = listeners[type] || [];
        listeners[type].push(fn);
      },
      removeEventListener: function (type, fn) {
        if (!intercepted) return real.removeEventListener.apply(real, arguments);
        if (!listeners[type]) return;
        listeners[type] = listeners[type].filter(function (f) {
          return f !== fn;
        });
      },
      setRequestHeader: function (k, v) {
        if (!intercepted) return real.setRequestHeader(k, v);
      },
      getAllResponseHeaders: function () {
        if (!intercepted) return real.getAllResponseHeaders();
        return "content-type: text/plain; charset=utf-8\r\n";
      },
      getResponseHeader: function (k) {
        if (!intercepted) return real.getResponseHeader(k);
        if (String(k).toLowerCase() === "content-type") return "text/plain; charset=utf-8";
        return null;
      },
      overrideMimeType: function (m) {
        if (!intercepted) return real.overrideMimeType(m);
      },
      abort: function () {
        if (!intercepted) return real.abort();
      },
      open: function (method, url, async, user, pass) {
        var parsed = parseNknuUrl(url);
        if (parsed && getTransportMode() !== "local") {
          intercepted = true;
          parsedRoute = parsed;
          wrapper.readyState = 1;
          wrapper.responseURL = url;
          return;
        }
        intercepted = false;
        if (parsed && getTransportMode() === "local" && parsed.isSameOriginGo) {
          url = "http://127.0.0.1:4444" + (parsed.url.pathname.endsWith("/UDP") ? "/UDP" : "/GO") + parsed.url.search;
        }
        // Mirror real XHR properties/events cleanly
        real.onreadystatechange = function () {
          wrapper.readyState = real.readyState;
          wrapper.status = real.status;
          wrapper.statusText = real.statusText;
          try {
            if (!real.responseType || real.responseType === "text") wrapper.responseText = real.responseText;
          } catch (e) {}
          try {
            wrapper.response = real.response;
          } catch (e) {}
          wrapper.responseURL = real.responseURL;
          if (typeof wrapper.onreadystatechange === "function") wrapper.onreadystatechange.apply(wrapper, arguments);
        };
        real.onload = function () {
          wrapper.readyState = real.readyState;
          wrapper.status = real.status;
          wrapper.statusText = real.statusText;
          try {
            if (!real.responseType || real.responseType === "text") wrapper.responseText = real.responseText;
          } catch (e) {}
          try {
            wrapper.response = real.response;
          } catch (e) {}
          if (typeof wrapper.onload === "function") wrapper.onload.apply(wrapper, arguments);
        };
        real.onloadend = function () {
          if (typeof wrapper.onloadend === "function") wrapper.onloadend.apply(wrapper, arguments);
        };
        real.onerror = function () {
          if (typeof wrapper.onerror === "function") wrapper.onerror.apply(wrapper, arguments);
        };
        real.ontimeout = function () {
          if (typeof wrapper.ontimeout === "function") wrapper.ontimeout.apply(wrapper, arguments);
        };
        real.onabort = function () {
          if (typeof wrapper.onabort === "function") wrapper.onabort.apply(wrapper, arguments);
        };
        return real.open.apply(real, [method, url, async !== false, user, pass]);
      },
      send: function (body) {
        if (!intercepted) {
          real.timeout = wrapper.timeout;
          real.withCredentials = wrapper.withCredentials;
          if (wrapper.responseType) real.responseType = wrapper.responseType;
          return real.send(body);
        }
        handleWebRoute(parsedRoute).then(function (res) {
          wrapper.readyState = 4;
          wrapper.status = res.status || 200;
          wrapper.statusText = "OK";
          wrapper.responseText = res.body;
          if (wrapper.responseType === "json") {
            try {
              wrapper.response = JSON.parse(res.body);
            } catch (e) {
              wrapper.response = res.body;
            }
          } else {
            wrapper.response = res.body;
          }
          var ev = { type: "readystatechange", target: wrapper };
          if (typeof wrapper.onreadystatechange === "function") wrapper.onreadystatechange(ev);
          (listeners.readystatechange || []).forEach(function (fn) {
            fn.call(wrapper, ev);
          });
          var lev = { type: "load", target: wrapper };
          if (typeof wrapper.onload === "function") wrapper.onload(lev);
          (listeners.load || []).forEach(function (fn) {
            fn.call(wrapper, lev);
          });
          var leev = { type: "loadend", target: wrapper };
          if (typeof wrapper.onloadend === "function") wrapper.onloadend(leev);
          (listeners.loadend || []).forEach(function (fn) {
            fn.call(wrapper, leev);
          });
        });
      },
    };
    return wrapper;
  }
  PatchedXHR.UNSENT = 0;
  PatchedXHR.OPENED = 1;
  PatchedXHR.HEADERS_RECEIVED = 2;
  PatchedXHR.LOADING = 3;
  PatchedXHR.DONE = 4;
  window.XMLHttpRequest = PatchedXHR;

  // ---------------- Subtle Floating Web Mode Status Pill (top window only) ----------------
  var badgeEl = null;
  function updateBadgeUI() {
    if (!badgeEl) return;
    var mode = getTransportMode();
    var dot = badgeEl.querySelector(".nknu-dot");
    var txt = badgeEl.querySelector(".nknu-txt");
    var toggleBtn = badgeEl.querySelector(".nknu-toggle");
    if (mode === "local") {
      dot.style.background = "#f59e0b";
      txt.textContent = "本機 NKNUBLOCK.exe 橋接模式";
      toggleBtn.textContent = "切回純網頁模擬";
    } else if (simState.connected && simState.mode === "1") {
      dot.style.background = "#22c55e";
      txt.textContent = "免登入網頁版｜USB 實體板已連線";
      toggleBtn.textContent = "切換本機橋接";
    } else if (simState.connected && simState.mode === "5") {
      dot.style.background = "#22c55e";
      txt.textContent = "免登入網頁版｜5016B 模擬器已連線";
      toggleBtn.textContent = "切換本機橋接";
    } else {
      dot.style.background = "#38bdf8";
      txt.textContent = "免登入網頁版｜點「模擬」→「連線」即可測試";
      toggleBtn.textContent = "切換本機橋接";
    }
  }

  function mountBadge() {
    // Only render on top-level editor window, not inside StaticChart iframes
    if (window.self !== window.top) return;
    if (!document.body || badgeEl) return;

    badgeEl = document.createElement("div");
    badgeEl.id = "nknu-web-bridge-pill";
    badgeEl.style.cssText =
      "position:fixed;right:12px;bottom:10px;z-index:99999;display:flex;align-items:center;gap:8px;" +
      "background:rgba(15,23,42,0.88);color:#f8fafc;padding:5px 10px;border-radius:999px;" +
      "font:12px/1.3 'Microsoft JhengHei',system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,0.22);" +
      "backdrop-filter:blur(6px);user-select:none;";
    badgeEl.innerHTML =
      '<span class="nknu-dot" style="width:8px;height:8px;border-radius:50%;display:inline-block;background:#38bdf8;"></span>' +
      '<span class="nknu-txt"></span>' +
      '<button type="button" class="nknu-toggle" style="border:1px solid rgba(255,255,255,0.28);background:rgba(255,255,255,0.12);color:#fff;border-radius:999px;padding:2px 8px;font-size:11px;cursor:pointer;"></button>' +
      '<button type="button" class="nknu-close" title="隱藏提示列" style="border:none;background:transparent;color:#94a3b8;cursor:pointer;font-size:13px;padding:0 2px;">×</button>';

    badgeEl.querySelector(".nknu-toggle").addEventListener("click", function () {
      var next = getTransportMode() === "local" ? "web" : "local";
      setTransportMode(next);
    });
    badgeEl.querySelector(".nknu-close").addEventListener("click", function () {
      badgeEl.style.display = "none";
    });
    document.body.appendChild(badgeEl);
    updateBadgeUI();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountBadge);
  } else {
    mountBadge();
  }

  window.__NKNU_WEB_BRIDGE__ = {
    simState: simState,
    getTransportMode: getTransportMode,
    setTransportMode: setTransportMode,
    evalSimGoCommand: evalSimGoCommand,
  };
})();
