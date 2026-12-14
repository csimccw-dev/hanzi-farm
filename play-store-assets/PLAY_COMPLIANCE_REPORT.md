# Google Play 政策與上架規格合規檢視報告（《魔法寵物國語樂園》）

檢視對象：`com.hanzifarm.magicpet` v1.0.0 (`versionCode: 1`)
產出檔案：`C:\Playground\hanzi-farm\android-app\app\build\outputs\bundle\release\app-release.aab`
檢視日期：2026-12-14

---

## 政策合規檢核表（共 11 項）

| 檢查項目 | Google Play 最新規定 | 本專案實作與修正情形 | 狀態 |
|---|---|---|---|
| **1. Target API Level（目標 SDK）** | 2025/2026 新上架 App 須達 **Android 15+ / SDK 35–36** | `compileSdk 36`、`targetSdk 36`（Android 16），`minSdk 24`（Android 7.0+） | ✅ **PASS** |
| **2. 應用程式存取權限（App Access）** | 不可將測試功能或完整關卡鎖在私有密碼後方導致審查員無法測試 | 新增 `isAndroidApp()` 偵測，在 Android App 中自動跳過網頁版 `1101` 密碼門鎖並隱藏鎖定按鈕（網頁版仍保留 `1101` 密碼） | ✅ **PASS** |
| **3. 兒童與家庭政策（Families Policy）** | 專為兒童設計之 App 不可含不當廣告、追蹤 SDK、誘導消費或非受控外部跳轉 | 無廣告、無內購、無分析追蹤 SDK；`WebViewClientCompat.shouldOverrideUrlLoading` 將導覽鎖定於本地資產網域 `https://appassets.androidplatform.net`，防止孩童跳出 App | ✅ **PASS** |
| **4. 隱私權政策與資料安全（Privacy & Data Safety）** | Play Console 與兒童 App 皆須提供公開隱私權政策網址與清楚資料說明 | 已建立中英雙語 [privacy.html](file:///C:/Playground/hanzi-farm/privacy.html) 上線網址，並於 App 右上選單新增「🛡️ 隱私權與家長說明」視窗 | ✅ **PASS** |
| **5. 權限最小化與 AD_ID 聲明** | 不可宣告不必要危險權限；無廣告之兒童 App 不可含 `AD_ID` | `aapt2 dump permissions` 實測僅含 `android.permission.INTERNET`（及 AndroidX `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`），零 `AD_ID`、零定位／相機／麥克風／聯絡人權限 | ✅ **PASS** |
| **6. 應用程式體積上限（App Bundle 200 MB）** | `.aab` `base` 基礎模組壓縮後不得超過 **200 MB**（Install-time 資產包限 1 GB） | 使用 Google Play Asset Delivery 拆分為 `base`（壓縮 **139.08 MB**）＋ `:asset_audio` (`install-time`，壓縮 **143.76 MB**，含 1,941 支煉金語音） | ✅ **PASS** |
| **7. 語音朗讀授權與離線可用性** | 不可依賴未授權之非官方端點，核心體驗須穩定且可離線 | [sound.js](file:///C:/Playground/hanzi-farm/js/sound.js) 透過 `HanziFarmNative.speak()` 直接呼叫裝置原生 Android `TextToSpeech`（`zh-TW`，自動切換 Google TTS），並將 `hanzi-writer.min.js` 本地打包進 `js/vendor/` | ✅ **PASS** |
| **8. Release 安全性與 WebView 強化** | Release 版不得開啟 `debuggable` 或 `WebView` 偵錯、不得允許明文 HTTP | Release 啟用 R8 混淆壓縮；`WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)`；`usesCleartextTraffic="false"`＋`network_security_config.xml`；`allowFileAccess=false` | ✅ **PASS** |
| **9. 平板・大螢幕・Edge-to-Edge（Android 15/16）** | 不得強制鎖定單一螢幕方向，須正確處理狀態列／手勢導覽列安全區與返回鍵 | `screenOrientation="fullUser"`、`resizeableActivity="true"`、支援全尺寸螢幕；`EdgeToEdge.enable()`＋`WindowInsetsCompat` 安全內距；實作 `OnBackPressedDispatcher` 逐層返回 | ✅ **PASS** |
| **10. 商標與智慧財產權避險** | 名稱與說明不得冒充官方出版社或侵犯第三方商標 | 商店名稱定為「《魔法寵物國語樂園》」，清除遊戲引導與商品文案內之第三方商標詞彙，並於隱私頁與 App 內明確標註「獨立開發教育工具」聲明 | ✅ **PASS** |
| **11. 商店素材完整度** | 需備妥 512×512 PNG 圖示、1024×500 宣傳圖、文案與簽章 `.aab` | 已備齊 `app-icon-512x512.png`、`feature-graphic-1024x500.png`、`STORE_LISTING_TEXT.md`、`PLAY_RELEASE_GUIDE.md` 與 `jarsigner` 驗證通過之 `.aab` | ✅ **PASS** |

---

## 本機全功能自動化實測結果（Headless Chrome CDP）
- **網頁版模式**：驗證仍保有 `1101` 密碼門鎖保護（`PHASE1_WEB_LOCKED=True`，輸入 `1101` 解鎖成功）。
- **Android App 模式（模擬 `window.HanziFarmNative` 橋接）**：
  - 自動解鎖密碼鎖且隱藏「重新鎖定」按鈕：`PASS`
  - 「🛡️ 隱私權與家長說明」視窗開啟與實體返回鍵關閉：`PASS`
  - 原生 TTS 語音橋接呼叫正常、`translate.googleapis.com` 與 `cdn.jsdelivr.net` 呼叫數皆為 **`0`**：`PASS`
  - 康軒／翰林／南一 3 版本 × 年級切換正常、`1024×768`／`820×1180` 平板與 `390×844` 手機水平溢出皆為 **`0 px`**：`PASS`
  - 動物樂園、城鎮地圖、生字詳解卡（15 張）、離線 `HanziWriter` 筆順雙框繪製（`2` SVGs）、魔法寵物養成四大關卡（魔藥／礦石／融合／成語）、成語字典（80 筆首頁載入）、寵物小屋、寵物圖鑑（12 隻）、怪獸圖鑑（100 隻）與對戰競技場 + Android `handleAndroidBack()` 全層級返回（首頁返回回傳 `false` 觸發雙擊退出提示）：`ALL PASS`
- **測試期間發現並已修復之項目**：
  1. 初次測得 `/favicon.ico` 404 → 已於 `index.html` 與 `privacy.html` 補入 `<link rel="icon" type="image/png" href="./images/grade/icon-pet.png?v=55">` 消除 404。
  2. （既有備援說明）本地 `data/moe/` 收錄 242 個教育部臺灣標準筆順補丁，其餘字元（如「耳」`8033.json`）在嘗試本地路徑後會自動切換至公開 `hanzi-writer-data` 筆順並成功渲染（`writeSvg=2`）。
