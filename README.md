# NKNUBLOCK 4.0.2 免登入網頁版（5016B 積木程式與模擬器）

本存放庫將 **高師大 FabLab-NKNU** 官方釋出之 **NKNUBLOCK 4.0.2 免授權版** 前端網頁介面與硬體模擬器部署於 GitHub Pages，讓師生透過瀏覽器**免登入、免安裝**即可直接撰寫積木程式並操作 **5016B 智慧數控教具模擬器**。

## 線上使用方式

開啟 GitHub Pages 網址後即可直接使用，**不需任何帳號登入或序號驗證**：

1. **積木程式設計與存檔**：
   - 支援完整 Scratch 3.0 積木與 NKNU 5016B / 4060 / 5012 / 5016A 專屬積木、角色與音效素材庫、中文積木說明文件（Docs）、讀取／儲存 `.sb3` 專案檔。
2. **內建 5016B 虛擬硬體模擬器（免安裝、全平台支援）**：
   - 點擊舞台區上方 **「顯示硬體模擬」** 圖示開啟右側模擬器面板（預設為 **5016B 智慧數控教具平台**，可由下拉選單切換 4060 / 5012 / 5016A）。
   - 點擊模擬器上的 **「按左鍵連接 USB」**，或於上方工具列選擇 **「模擬」→「連線」**，即可直接執行積木控制蜂鳴器、RGB LED、8×8 點矩陣、OLED 顯示、SG90 伺服馬達、N20 馬達，並拖曳超音波距離、搖桿、霍爾感測器、光感測器與溫溼度滑桿即時回饋給積木程式！
   - 亦支援 **即時圖表（Chart）** 積木於網頁中即時繪製折線圖。
3. **Chrome / Edge USB WebSerial 直連實體 5016B 主板（選用）**：
   - 若實體 5016B（Arduino Nano）**已預先燒錄 NKNU 韌體**，在最新版 Chrome / Edge 上於上方連線模式選擇 **「USB」→「連線」**，即可透過瀏覽器原生 WebSerial API 直接控制實體主板。
4. **連接本機 Windows `NKNUBLOCK.exe`（選用）**：
   - 若電腦已執行桌面版 `NKNUBLOCK.exe`，可點擊右下角狀態列切換至 **「本機橋接模式」**。

## 純網頁版與桌面版功能差異說明

| 功能項目 | GitHub Pages 免登入網頁版 | Windows 桌面版 `NKNUBLOCK.exe` |
| --- | :---: | :---: |
| 免登入開啟積木編輯器、`.sb3` 讀存 | ✅ | ✅ |
| 角色／背景／音效庫、積木中文 PDF 說明 | ✅ | ✅ |
| 5016B / 4060 / 5012 / 5016A 互動硬體模擬器 | ✅ | ✅ |
| 即時數據圖表 | ✅ | ✅ |
| 控制已燒錄韌體的實體 5016B（USB） | ✅（Chrome / Edge WebSerial） | ✅ |
| 編譯 Arduino C++ 並燒錄 `.hex` 韌體 / ESP8266 | ❌（需本機編譯工具） | ✅ |
| NKNU 氣象雲（IIS + MySQL 伺服器） | ❌（需本機伺服器） | ✅（搭配 `NKNUBLOCK_WebServer`） |

## 授權與致謝

- 本專案之積木編輯器源自 **FabLab-NKNU（國立高雄師範大學 自造者基地／教育部 PBL-STEM+C 計畫）** 釋出之 NKNUBLOCK 4.0.2 免授權版本。
- NKNUBLOCK 係基於 **MIT Scratch 3.0**（Lifelong Kindergarten Group, MIT Media Lab）開發，相關開源授權聲明請參閱 [LICENSE_NOTICES/MITScratch.txt](LICENSE_NOTICES/MITScratch.txt)。
