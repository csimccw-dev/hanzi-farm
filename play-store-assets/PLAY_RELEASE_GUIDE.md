# Google Play 正式上架操作步驟指南（《魔法寵物國語樂園》）

## 1. 產出檔案位置確認
- **Google Play 上架用簽章 App Bundle（`.aab`）**：
  `C:\Playground\hanzi-farm\android-app\app\build\outputs\bundle\release\app-release.aab`
  - 套件名稱（Application ID）：`com.hanzifarm.magicpet`
  - 模組拆分（Play Asset Delivery）：
    - `base` 基礎模組（< 145 MB，遠低於 Google Play 200 MB 上限）
    - `asset_audio` (`install-time`) 安裝時語音資源包（內含 1,941 支煉金語音 MP3，安裝自動合併）
- **Android 實機測試預覽安裝包（`.apk`）**：
  `C:\Playground\hanzi-farm\releases\HanziFarm-v1.0.0-preview.apk`
- **商店視覺素材**：
  - 高解析度圖示（512×512 PNG）：`C:\Playground\hanzi-farm\play-store-assets\app-icon-512x512.png`
  - 置頂宣傳圖（1024×500 PNG）：`C:\Playground\hanzi-farm\play-store-assets\feature-graphic-1024x500.png`
- **隱私權政策公開網址（必填）**：
  `https://csimccw-dev.github.io/hanzi-farm/privacy.html`

---

## 2. ⚠️ 簽章金鑰備份提醒（極重要！）
本專案正式簽章金鑰位於：
- `C:\Playground\hanzi-farm\android-app\hanzi-farm-release.jks`
- `C:\Playground\hanzi-farm\android-app\keystore.properties`

兩者皆已受 `.gitignore` 保護，**不會提交到 GitHub 公開倉庫**。請務必將上述兩個檔案另外備份到您的私人雲端硬碟或隨身碟；若遺失 `.jks` 金鑰，未來將無法直接推送 App 更新版本，並建議在 Play Console 啟用 **Play 應用程式簽署（Play App Signing）** 由 Google 託管最終發布金鑰。

---

## 3. 在 Google Play Console 建立與上傳步驟
1. 登入 **Google Play Console** → 建立新應用程式 → 名稱填入 `魔法寵物國語樂園`、預設語言 `繁體中文（台灣）`、應用程式類型 `應用程式`、免費。
2. 前往左側 **政策與計畫 → 應用程式內容（App content）**：
   - **隱私權政策**：填入 `https://csimccw-dev.github.io/hanzi-farm/privacy.html`
   - **應用程式存取權限**：選擇無特殊限制即可使用全部功能
   - **廣告**：否（無廣告）
   - **目標對象與內容**：勾選 `6–8 歲`、`9–12 歲`，同意遵守 **家庭政策（Families Policy）**
   - **資料安全（Data Safety）**：選擇「否，不收集或分享使用者資料」
   - **內容分級**：完成問卷取得 `3+ / 普遍級`
   - **新聞／政府／金融／健康聲明**：不適用
3. 前往 **成長 → 商店存在 → 主要商店資訊**：
   - 上傳 `app-icon-512x512.png`（512×512）與 `feature-graphic-1024x500.png`（1024×500）
   - 貼上 `STORE_LISTING_TEXT.md` 中的名稱、簡短說明與完整說明
   - 依實機畫面擷取至少 2 張手機、2 張 7 吋／10 吋平板螢幕截圖上傳（建議於測試機或平板擷取首頁、筆順、成語、打怪畫面）
4. 前往 **測試與發布 → 內部測試（或正式發布）**：
   - 上傳 `app-release.aab`（**必須上傳 `.aab`，不可上傳 `.apk`**），版本代碼為 `1`（`1.0.0`），送出審查！

---

## 4. 日後更新網頁遊戲並重新編譯 App 的一鍵指令
未來若有調整遊戲內容或題庫，只要執行以下一行指令即可重新打包最新簽章 `.aab` 與預覽 `.apk`（記得先將 `android-app/app/build.gradle` 的 `versionCode` +1）：
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\Playground\hanzi-farm\android-app\build-release.ps1
```
