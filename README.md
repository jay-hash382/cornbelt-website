# 「玉」測產量？｜VS Code 本機編輯版

本專案為目前已發布網站的靜態版原始碼，保留原有 HTML、CSS、JavaScript、影片、圖表及互動動畫。不需要 npm 或建置流程。

## 開啟方式（Windows）
1. 解壓縮 ZIP，以 VS Code 選擇「檔案 > 開啟資料夾」，開啟 cornbelt-website。
2. 在 VS Code 的終端機輸入：
   ```powershell
   py -m http.server 8000
   ```
   （如 Python 指令為 python，改用 python -m http.server 8000。）
3. 在瀏覽器開啟 http://localhost:8000/。修改後存檔並重新整理網頁。
4. 若已安裝 Live Server，也可以直接對 index.html 選擇 Open with Live Server。

## 主要檔案
- index.html：首頁、研究成果版面、靜態文字、導覽。
- app.js：Transformer、Cubist 教學文字及動態研究成果、互動控制。
- data.js：模型教學與資料內容。
- style.css、film-style.css、results-motion.css：版面及動畫樣式。
- film.js：首頁影片控制。
- results-motion.js：成果動畫及重播。
- assets/：影片、圖片、圖表及 CSV。

## 交給 Codex
在 VS Code 中開啟 Codex，並指示：「請只修改我指定的文字；保留既有版面、配色、影片、互動功能、動畫及研究數值，不要重構其他程式。修改後列出改動的檔案。」

本機修改不會自動同步至原本的 ChatGPT 網站；若需更新原網站，可將修改後的檔案或 ZIP 提供給 ChatGPT，另行部署。
