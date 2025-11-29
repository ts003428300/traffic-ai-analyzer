# Traffic AI Analyzer 🚦

[English](#english) | [繁體中文](#繁體中文)

---

<a name="english"></a>
## English

**Traffic AI Analyzer** is a powerful web application that leverages Google Gemini's multimodal AI capabilities to automatically analyze dashcam footage for traffic violations. It detects events, identifies license plates, estimates fines, and generates a complete evidence package for reporting.

### ✨ Features

*   **AI-Powered Analysis**: Uses **Google Gemini 3.0 Pro (Preview)** to detect violations (e.g., running red lights, illegal parking) and identify license plates with high accuracy.
*   **Automated Evidence**: Automatically clips the relevant video segment and extracts the clearest frame as photographic evidence.
*   **Report Generation**: Generates a formal violation report text suitable for government submission.
*   **One-Click Download**: Packages all evidence (video clip, image, text report) into a single ZIP file.
*   **Modern UI**: Cyberpunk-inspired dark mode interface with smooth animations.
*   **Privacy First**: Your API key is stored locally in your environment variables.

### 🚀 Getting Started

#### Prerequisites
*   Node.js (v18+)
*   Python (v3.10+)
*   FFmpeg (Installed automatically via python package, but system install recommended for performance)
*   Google Gemini API Key ([Get it here](https://aistudio.google.com/app/apikey))

#### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/traffic-ai-analyzer.git
    cd traffic-ai-analyzer
    ```

2.  **Backend Setup**
    ```bash
    cd backend
    python -m venv venv
    source venv/bin/activate  # On Windows: venv\Scripts\activate
    pip install -r requirements.txt
    ```

3.  **Frontend Setup**
    ```bash
    cd ../frontend
    npm install
    ```

#### Usage

1.  **Start the Backend**
    ```bash
    cd backend
    source venv/bin/activate
    uvicorn main:app --reload
    ```

2.  **Start the Frontend**
    ```bash
    cd frontend
    npm run dev
    ```

3.  **Open the App**
    Go to `http://localhost:5173`. On first launch, you will be prompted to enter your Google API Key.

---

<a name="繁體中文"></a>
## 繁體中文

**Traffic AI Analyzer** 是一個強大的網頁應用程式，利用 Google Gemini 的多模態 AI 能力，自動分析行車記錄器影片中的交通違規事件。它能偵測違規行為、辨識車牌、估算罰金，並生成完整的檢舉懶人包。

### ✨ 功能特色

*   **AI 智能分析**: 使用 **Google Gemini 3.0 Pro (Preview)** 偵測違規（如闖紅燈、違規停車）並辨識車牌。
*   **自動化蒐證**: 自動剪輯違規片段，並擷取最清晰的畫面作為照片證據。
*   **檢舉文案生成**: 自動生成符合檢舉格式的正式違規敘述。
*   **一鍵下載**: 將所有證據（影片片段、照片、文字報告）打包成一個 ZIP 檔案。
*   **現代化介面**: 賽博龐克風格的深色模式介面，搭配流暢的動畫效果。
*   **隱私優先**: 您的 API Key 僅儲存在本地端的環境變數中。

### 🚀 快速開始

#### 前置需求
*   Node.js (v18+)
*   Python (v3.10+)
*   FFmpeg (透過 Python 套件自動安裝，但建議系統安裝以獲得更好效能)
*   Google Gemini API Key ([在此取得](https://aistudio.google.com/app/apikey))

#### 安裝步驟

1.  **複製專案**
    ```bash
    git clone https://github.com/yourusername/traffic-ai-analyzer.git
    cd traffic-ai-analyzer
    ```

2.  **後端設定**
    ```bash
    cd backend
    python -m venv venv
    source venv/bin/activate  # Windows 使用者: venv\Scripts\activate
    pip install -r requirements.txt
    ```

3.  **前端設定**
    ```bash
    cd ../frontend
    npm install
    ```

#### 使用說明

1.  **啟動後端**
    ```bash
    cd backend
    source venv/bin/activate
    uvicorn main:app --reload
    ```

2.  **啟動前端**
    ```bash
    cd frontend
    npm run dev
    ```

3.  **開啟應用程式**
    前往 `http://localhost:5173`。首次啟動時，系統會提示您輸入 Google API Key。
