from fastapi import FastAPI, Request, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from llm import extract_text_from_pdf, extract_text_from_docx, get_health_analysis
from docx import Document
import io
import traceback

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

@app.get("/", response_class=HTMLResponse)
async def read_root(request: Request):
    return templates.TemplateResponse(request=request, name="index.html")

@app.post("/analyze")
async def analyze_report(file: UploadFile = File(...)):
    try:
        print(f"DEBUG: Received file {file.filename}")
        content = await file.read()
        
        # 2. Extract text based on file type
        filename = file.filename.lower()
        if filename.endswith('.pdf'):
            report_text = extract_text_from_pdf(content)
        elif filename.endswith('.docx'):
            report_text = extract_text_from_docx(content)
        else:
            report_text = content.decode('utf-8')
            
        print(f"DEBUG: Extracted {len(report_text)} characters")

        if not report_text.strip():
            return JSONResponse(status_code=400, content={"detail": "Empty report text."})

        # 3. Get analysis from Gemini
        analysis_result = get_health_analysis(report_text)
        
        return {"analysis": analysis_result}

    except Exception as e:
        # This will print the full error to your terminal!
        print("!!! SERVER ERROR !!!")
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"detail": f"Server Error: {str(e)}"})

@app.post("/download-docx")
async def download_docx(request: Request):
    data = await request.json()
    analysis_text = data.get("text", "")
    
    # Create Word Doc
    doc = Document()
    doc.add_heading('NutriSmart AI - Health Analysis', 0)
    
    # Simple formatting: Split by lines and add to doc
    for line in analysis_text.split('\n'):
        if line.strip().startswith('#'):
            doc.add_heading(line.replace('#', '').strip(), level=1)
        else:
            doc.add_paragraph(line)
            
    # Save to memory
    file_stream = io.BytesIO()
    doc.save(file_stream)
    file_stream.seek(0)
    
    return StreamingResponse(
        file_stream, 
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": "attachment; filename=Health_Analysis.docx"}
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
