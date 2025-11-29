import os
import shutil
import json
import zipfile
import io
import subprocess
from typing import List, Optional
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
import google.generativeai as genai
from dotenv import load_dotenv
import ffmpeg
import time
import static_ffmpeg
import uvicorn

static_ffmpeg.add_paths()

load_dotenv()

app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure Gemini
# Expects GOOGLE_API_KEY in .env
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

UPLOAD_DIR = "temp_uploads"
OUTPUT_DIR = "temp_outputs"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

class AnalysisRequest:
    video_filename: str
    model_id: str

@app.post("/upload")
async def upload_video(file: UploadFile = File(...)):
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return {"filename": file.filename, "path": file_path}

@app.post("/analyze")
async def analyze_video(
    video_filename: str = Form(...),
    model_id: str = Form(...)
):
    video_path = os.path.join(UPLOAD_DIR, video_filename)
    if not os.path.exists(video_path):
        raise HTTPException(status_code=404, detail="Video not found")

    print(f"Uploading {video_filename} to Gemini...")
    video_file = genai.upload_file(path=video_path)
    
    # Wait for processing
    while video_file.state.name == "PROCESSING":
        print("Waiting for video processing...")
        time.sleep(2)
        video_file = genai.get_file(video_file.name)

    if video_file.state.name == "FAILED":
        raise HTTPException(status_code=500, detail="Video processing failed")

    print(f"Video ready. Analyzing with {model_id}...")
    
    # Create the prompt
    prompt = """
    Analyze this dashcam footage for traffic violations in Taiwan.
    Return a JSON array where each object represents a violation.
    IMPORTANT: All text fields (type, location, description, report_text) MUST be in Traditional Chinese (繁體中文) suitable for Taiwan traffic reporting.
    
    Fields required:
    1. "type": The type of violation in Chinese (e.g., 闖紅燈, 未禮讓行人, 逆向行駛).
    2. "start_time": Start time of the violation in seconds (float).
    3. "end_time": End time of the violation in seconds (float).
    4. "best_frame_time": The timestamp (seconds) where the license plate is most clearly visible.
    5. "license_plate": The license plate number if visible, else "Unknown".
    6. "location": Estimated location in Chinese based on street signs or landmarks (e.g., 台北市信義區松壽路).
    7. "fine_estimate": Estimated fine in NTD (e.g., 600-1800).
    8. "description": A brief description of the event in Chinese.
    9. "report_text": A formal paragraph in Chinese suitable for police reporting (檢舉敘述), describing the violation clearly (Time, Location, Vehicle, Action). Example: "該車輛於...在...沿...路行駛時，違規..."
    
    Output ONLY the JSON array.
    """

    try:
        model = genai.GenerativeModel(model_name=model_id)
        response = model.generate_content(
            [video_file, prompt],
            request_options={"timeout": 600}
        )
        
        # Extract JSON from response
        text = response.text
        # Clean up markdown code blocks if present
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0]
        elif "```" in text:
            text = text.split("```")[1].split("```")[0]
            
        analysis_result = json.loads(text)
        return {"violations": analysis_result}
        
    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate-package")
async def generate_package(
    video_filename: str = Form(...),
    violation_data: str = Form(...) # JSON string
):
    try:
        violation = json.loads(violation_data)
        video_path = os.path.join(UPLOAD_DIR, video_filename)
        
        timestamp = int(time.time())
        package_dir = os.path.join(OUTPUT_DIR, f"package_{timestamp}")
        os.makedirs(package_dir, exist_ok=True)
        
        # 1. Cut Video
        start_time = max(0, float(violation["start_time"]) - 10)
        end_time = float(violation["end_time"]) + 10
        duration = end_time - start_time
        
        clip_path = os.path.join(package_dir, "evidence_clip.mp4")
        (
            ffmpeg
            .input(video_path, ss=start_time, t=duration)
            .output(clip_path, c="copy") # Try copy first for speed, if fails might need re-encoding
            .run(overwrite_output=True, quiet=True)
        )
        
        # 2. Extract Keyframe
        keyframe_time = float(violation.get("best_frame_time", violation["start_time"]))
        image_path = os.path.join(package_dir, "evidence_photo.jpg")
        (
            ffmpeg
            .input(video_path, ss=keyframe_time)
            .output(image_path, vframes=1)
            .run(overwrite_output=True, quiet=True)
        )
        
        # 3. Generate Report Text
        text_path = os.path.join(package_dir, "report_info.txt")
        with open(text_path, "w") as f:
            f.write(f"違規事項: {violation.get('type')}\n")
            f.write(f"發生時間: {violation.get('start_time')}s - {violation.get('end_time')}s\n")
            f.write(f"車牌號碼: {violation.get('license_plate')}\n")
            f.write(f"違規地點: {violation.get('location')}\n")
            f.write(f"預估罰金: {violation.get('fine_estimate')}\n\n")
            f.write("=== 檢舉敘述 (複製貼上) ===\n")
            f.write(violation.get('report_text', ''))
            
        # 4. Zip it
        zip_path = os.path.join(OUTPUT_DIR, f"evidence_package_{timestamp}.zip")
        with zipfile.ZipFile(zip_path, 'w') as zipf:
            zipf.write(clip_path, "evidence_clip.mp4")
            zipf.write(image_path, "evidence_photo.jpg")
            zipf.write(text_path, "report_info.txt")
            
        return FileResponse(zip_path, filename=f"evidence_package_{timestamp}.zip")

    except Exception as e:
        print(f"Error generating package: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api-key-status")
async def get_api_key_status():
    api_key = os.getenv("GOOGLE_API_KEY")
    return {"configured": bool(api_key)}

class ApiKeyRequest(BaseModel):
    api_key: str

@app.post("/set-api-key")
async def set_api_key(request: ApiKeyRequest):
    try:
        # Write to .env file
        env_path = Path(".env")
        
        # Read existing content to preserve other vars if any (though currently only API key)
        content = ""
        if env_path.exists():
            content = env_path.read_text()
        
        # Update or append GOOGLE_API_KEY
        if "GOOGLE_API_KEY=" in content:
            lines = content.splitlines()
            new_lines = []
            found = False
            for line in lines:
                if line.startswith("GOOGLE_API_KEY="):
                    new_lines.append(f"GOOGLE_API_KEY={request.api_key}")
                    found = True
                else:
                    new_lines.append(line)
            if not found:
                 new_lines.append(f"GOOGLE_API_KEY={request.api_key}")
            content = "\n".join(new_lines)
        else:
            content += f"\nGOOGLE_API_KEY={request.api_key}\n"
            
        env_path.write_text(content)
        
        # Reload environment
        load_dotenv(override=True)
        
        # Re-configure GenAI with new key
        genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
        
        return {"status": "success", "message": "API Key saved successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
