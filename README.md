# CogniSuite

A comprehensive AI-powered suite with multiple intelligent tools for data generation, document analysis, code review, voice assistance, and SVG editing.

## Features

- **Data Generator**: Generate structured data using AI
- **Document Inspector**: Analyze and summarize documents
- **Code Analyzer**: Review code quality and security
- **Voice Assistant**: Voice-controlled AI assistant with speech recognition
- **SVG Editor**: AI-powered SVG generation and editing

## Tech Stack

**Backend:**
- FastAPI
- Google Gemini AI
- ChromaDB
- Python

**Frontend:**
- React
- Tailwind CSS
- Axios

## Setup

### Prerequisites
- Python 3.10+
- Node.js 16+
- Google Gemini API Key

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

4. Add your Gemini API key to `.env`:
```
GEMINI_API_KEY=your_api_key_here
```

5. Start the server:
```bash
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

## Usage

1. Open http://localhost:3000 in your browser
2. Navigate through different tools using the sidebar
3. Each tool provides AI-powered functionality for specific tasks

## API Endpoints

- `POST /api/generate-data` - Generate structured data
- `POST /api/upload-document` - Upload documents
- `POST /api/inspect-document` - Analyze documents
- `POST /api/analyze-code` - Review code
- `POST /api/voice-command` - Process voice commands
- `POST /api/generate-svg` - Generate SVG graphics

## Environment Variables

```
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
CHROMA_PERSIST_DIR=./chroma_db
CORS_ORIGINS=http://localhost:3000
BACKEND_URL=http://localhost:8000
FRONTEND_PORT=3000
```

## License

MIT License