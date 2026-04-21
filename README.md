# NutriSmart AI | Food & Health Optimizer 🥗

NutriSmart AI is a smart solution designed to help individuals make better food choices and build healthier eating habits. By leveraging biological data from health reports, the app provides personalized nutritional insights and actionable meal plans using Gemini AI.

## 🚀 Features
- **Health Report Analysis:** Upload PDF or Word documents (blood tests, clinic summaries) to extract medical markers.
- **Gemini AI Integration:** Advanced reasoning to map health markers (e.g., High Cholesterol, Vitamin Deficiency) to specific nutritional needs.
- **Smart Recommendations:** 
  - ✅ Foods to prioritize based on your body's needs.
  - ❌ Foods to avoid to prevent worsening conditions.
- **3-Day Meal Plan:** Automatically generated meal strategies to kickstart healthier habits.
- **Premium Dashboard:** Clean, responsive, and futuristic UI with dark mode and glassmorphism.
- **Export to Word:** Download your AI analysis as a professional `.docx` report.

## 🛠️ Technology Stack
- **Backend:** FastAPI (Python)
- **Frontend:** HTML5, CSS3 (Vanilla), JavaScript (Vanilla)
- **AI Engine:** Google Gemini 1.5 Flash
- **Document Processing:** PyPDF2, python-docx
- **Styling:** Custom CSS with Glassmorphism and UI/UX best practices.

## 📦 Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd Food-Health-app
   ```

2. **Create a virtual environment:**
   ```bash
   python -m venv venv
   .\venv\Scripts\Activate.ps1  # Windows
   source venv/bin/activate     # Mac/Linux
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure Environment Variables:**
   Create a `.env` file in the root directory:
   ```env
   GOOGLE_API_KEY=your_gemini_api_key_here
   ```

5. **Run the application:**
   ```bash
   uvicorn main:app --reload
   ```
   Visit `http://127.0.0.1:8000` in your browser.

## 📄 License
This project was developed for the [Your Hackathon Name] Hackathon.

## 📞 Contact
[Your Name] - [Your Email/Portfolio]
