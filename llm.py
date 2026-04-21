import google.generativeai as genai
import PyPDF2
import io
import os
from docx import Document
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# --- CONFIGURATION ---
API_KEY = os.getenv("GOOGLE_API_KEY")
if not API_KEY:
    print("WARNING: GOOGLE_API_KEY not found in environment variables!")
else:
    genai.configure(api_key=API_KEY)

def extract_text_from_pdf(file_content: bytes) -> str:
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_content))
        text = ""
        for page in pdf_reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + "\n"
        return text
    except Exception as e:
        print(f"PDF Extraction Error: {e}")
        raise e

def extract_text_from_docx(file_content: bytes) -> str:
    """Extracts text from a Word (.docx) file."""
    try:
        doc = Document(io.BytesIO(file_content))
        full_text = []
        for para in doc.paragraphs:
            full_text.append(para.text)
        return '\n'.join(full_text)
    except Exception as e:
        print(f"Docx Extraction Error: {e}")
        raise e

def get_health_analysis(report_text: str) -> str:
    if not API_KEY:
        return "Error: GOOGLE_API_KEY is missing. Check your .env file."

    try:
        # Use gemini-1.5-flash which is the fastest and most reliable for this
        model = genai.GenerativeModel('gemini-3-flash-preview')
        
        system_prompt = """
        You are a world-class Clinical Nutritionist and Health Data Analyst.
        Your goal is to transform complex medical data into a clear, empowering health strategy.
        
        STRICT FORMATTING RULES:
        1. START with a section called '🚨 TOP CONCERNS:' listing 2-3 most critical markers found.
        2. USE '🔍 CLINICAL INSIGHTS:' for the detailed analysis.
        3. USE '🥗 NUTRITION STRATEGY:' for foods to eat and avoid.
        4. USE '🍽️ PERSONALIZED MEAL PLAN:' for the 3-day plan.
        5. USE BOLD text for important markers and food names.
        
        Keep the tone professional yet encouraging.
        """
        
        response = model.generate_content([system_prompt, f"User Health Report Data:\n{report_text}"])
        return response.text
    except Exception as e:
        print(f"Gemini AI Error: {e}")
        return f"AI Analysis Error: {str(e)}"
