var wsUri = "ws://127.0.0.1:4446/ArduinoIO";
var websocket;
var _nknuChannel = null;
var _nknuUsingWebBridge = false;

function _isLocalBridgeMode() {
	try {
		return localStorage.getItem("nknublock_transport_mode") === "local";
	} catch (e) {
		return false;
	}
}

var BindWebSocket = function (ocn, om, oc, oerr) {
	if (!_isLocalBridgeMode() && typeof BroadcastChannel !== "undefined") {
		_nknuUsingWebBridge = true;
		var isChart = wsUri && wsUri.indexOf("ChartIO") !== -1;
		var chName = isChart ? "nknublock-web-chart" : "nknublock-web-bridge";
		if (_nknuChannel) {
			try { _nknuChannel.close(); } catch (e) {}
		}
		_nknuChannel = new BroadcastChannel(chName);
		websocket = {
			readyState: 1,
			send: function (message) {
				if (!_nknuChannel) return;
				if (!isChart) {
					_nknuChannel.postMessage({ type: "sim_sensor", data: String(message) });
				}
			},
			close: function () {
				this.readyState = 3;
				if (_nknuChannel) {
					if (!isChart) {
						try { _nknuChannel.postMessage({ type: "sim_closed" }); } catch (e) {}
					}
					try { _nknuChannel.close(); } catch (e) {}
					_nknuChannel = null;
				}
				if (typeof oc === "function") oc({});
			}
		};
		_nknuChannel.onmessage = function (evt) {
			var msg = evt.data;
			if (!msg) return;
			if (isChart && msg.type === "chart_data" && typeof om === "function") {
				om({ data: msg.payload });
			} else if (!isChart && msg.type === "sim_cmd" && typeof om === "function") {
				om({ data: msg.data });
			} else if (!isChart && msg.type === "sim_power_off") {
				if (typeof PowerOn !== "undefined" && PowerOn && typeof $ !== "undefined") {
					$("#PowerCable").click();
				}
			}
		};
		setTimeout(function () {
			if (isChart) {
				_nknuChannel.postMessage({ type: "chart_hello" });
			} else {
				_nknuChannel.postMessage({ type: "sim_hello" });
			}
			if (typeof ocn === "function") ocn({});
		}, 30);
		return;
	}

	_nknuUsingWebBridge = false;
	websocket = new WebSocket(wsUri);
	websocket.onopen = function (evt) { ocn(evt); };
	websocket.onclose = function (evt) { oc(evt); };
	websocket.onmessage = function (evt) { om(evt); };
	websocket.onerror = function (evt) { oerr(evt); };
};

// Listen for top-bar "模擬 -> 連線" power-on signal even before USB cable is clicked
(function () {
	if (typeof BroadcastChannel === "undefined") return;
	var ctrlCh = new BroadcastChannel("nknublock-web-bridge");
	ctrlCh.onmessage = function (evt) {
		if (!evt.data) return;
		if (evt.data.type === "sim_power_on") {
			if (typeof PowerOn !== "undefined" && !PowerOn && typeof $ !== "undefined" && $("#PowerCable").length) {
				$("#PowerCable").click();
			}
		} else if (evt.data.type === "sim_power_off") {
			if (typeof PowerOn !== "undefined" && PowerOn && typeof $ !== "undefined" && $("#PowerCable").length) {
				$("#PowerCable").click();
			}
		}
	};
})();

function CheckConnection() {
	if (websocket === null || websocket === undefined) return false;
	if (websocket.readyState === 3 || (typeof WebSocket !== "undefined" && websocket.readyState === WebSocket.CLOSED)) return false;
	return true;
}
function writeToLog(message) {
	console.log(message);
}
function Send(message) {
	if (websocket != null) websocket.send(message);
}
function Close() {
	if (websocket != null) websocket.close();
}
