# 「玉」測產量？｜VS Code 本機編輯版

本專案為目前已發布網站的靜態版原始碼，保留原有 HTML、CSS、JavaScript、影片、圖表及互動動畫。不需要 npm 或建置流程。

## 在 Windows 開啟網站

1. 在 VS Code 開啟含有 `index.html` 和 `assets` 的資料夾。目前本機位置是 `D:\預測玉米期貨\cornbelt-website\cornbelt-website`。
2. 在 VS Code 選擇「終端機 → 新增終端機」，輸入以下指令。

   ```powershell
   python -m http.server 8000 --bind 127.0.0.1
   ```

   如果你的 Python 指令是 `py`，把上面的 `python` 換成 `py`。
3. 在瀏覽器開啟 [http://localhost:8000/](http://localhost:8000/)。預覽期間保持終端機開啟，結束時按 `Ctrl+C`。

已安裝 VS Code 的 Live Server 擴充功能時，也可以在 `index.html` 上按右鍵，選擇 **Open with Live Server**。

## 從 GitHub 取得網站

登入有存取權限的 GitHub 帳號後，開啟 [cornbelt-website](https://github.com/jay-hash382/cornbelt-website)，選擇 **Code → Download ZIP**。解壓後開啟含有 `index.html` 的資料夾，依上方步驟預覽。

此 GitHub 儲存庫目前為私人儲存庫，用於保存原始碼。本機預覽網址是 `http://localhost:8000/`。

## 主要檔案
- index.html：首頁、研究成果版面、靜態文字、導覽。
- app.js：Transformer、Cubist 教學文字及動態研究成果、互動控制。
- data.js：模型教學與資料內容。
- style.css、film-style.css、results-motion.css：版面及動畫樣式。
- film.js：首頁背景影片的播放管理與導覽控制。
- results-motion.js：成果動畫及重播。
- assets/：影片、圖片、圖表及 CSV。

## 交給 Codex
在 VS Code 中開啟 Codex，並指示：「請只修改我指定的文字；保留既有版面、配色、影片、互動功能、動畫及研究數值，不要重構其他程式。修改後列出改動的檔案。」

本機修改不會自動同步至原本的 ChatGPT 網站；若需更新原網站，可將修改後的檔案或 ZIP 提供給 ChatGPT，另行部署。
