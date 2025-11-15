import google.generativeai as genai
from app.core.config import settings
from typing import Optional

class GeminiClient:
    def __init__(self):
        if not settings.gemini_api_key:
            raise ValueError("GEMINI_API_KEY not found in environment variables")
        genai.configure(api_key=settings.gemini_api_key)
        self.model = genai.GenerativeModel(settings.gemini_model)
    
    async def generate_text(self, prompt: str) -> str:
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            return f"Error generating text: {str(e)}"
    
    async def analyze_code(self, code: str, language: Optional[str] = None) -> dict:
        prompt = f"""
        Analyze this {language or 'code'} and provide:
        1. Improvement suggestions (max 5)
        2. Quality score (0-10)
        3. Complexity analysis (brief)
        4. Security concerns (if any)
        
        Code:
        {code}
        
        Return as JSON format.
        """
        response = await self.generate_text(prompt)
        return {"analysis": response}
    
    async def generate_data_schema(self, description: str, count: int) -> dict:
        prompt = f"""
        Generate {count} records of structured JSON data based on: {description}
        
        Return as valid JSON with consistent schema.
        """
        response = await self.generate_text(prompt)
        return {"data": response}
    
    async def summarize_document(self, text: str) -> dict:
        prompt = f"""
        Analyze this document and provide:
        1. Summary (2-3 sentences)
        2. Key points (3-5 bullet points)
        3. Main topics
        
        Document:
        {text[:4000]}...
        
        Return as JSON format.
        """
        response = await self.generate_text(prompt)
        return {"summary": response}

gemini_client = GeminiClient()