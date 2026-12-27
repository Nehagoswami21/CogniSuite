import google.generativeai as genai
from app.core.config import settings
from typing import Optional

class GeminiClient:
    def __init__(self):
        if not settings.gemini_api_key:
            raise ValueError("GEMINI_API_KEY not found in environment variables")
        genai.configure(api_key=settings.gemini_api_key)
        self.model = genai.GenerativeModel(settings.gemini_model)
    
    async def generate_text(self, prompt: str, json_mode: bool = False) -> str:
        gen_config = {"response_mime_type": "application/json"} if json_mode else None
        try:
            response = self.model.generate_content(prompt, generation_config=gen_config)
            return response.text
        except Exception as e:
            if "404" in str(e) or "not found" in str(e).lower():
                try:
                    fallback = genai.GenerativeModel("gemini-2.0-flash")
                    response = fallback.generate_content(prompt, generation_config=gen_config)
                    return response.text
                except Exception as fallback_err:
                    return f"Error generating text: {str(fallback_err)}"
            return f"Error generating text: {str(e)}"
    
    async def analyze_code(self, code: str, language: Optional[str] = None) -> dict:
        prompt = f"""
        Analyze this {language or 'code'} and return ONLY this JSON format:
        
        {{
            "improvements": ["suggestion 1", "suggestion 2", "suggestion 3", "suggestion 4", "suggestion 5"],
            "quality_score": 8.5,
            "complexity_analysis": "Brief complexity assessment",
            "security_concerns": ["concern 1", "concern 2"] or ["No major security issues found"]
        }}
        
        Code to analyze:
        ```{language or 'text'}
        {code}
        ```
        
        Provide specific, actionable feedback. Return ONLY the JSON.
        """
        response = await self.generate_text(prompt, json_mode=True)
        return {"analysis": response}
    
    async def generate_data_schema(self, description: str, count: int) -> dict:
        prompt = f"""
        Generate exactly {count} records of structured JSON data based on: {description}
        
        Requirements:
        1. Return ONLY a valid JSON array
        2. Each record should have consistent fields
        3. Use realistic sample data
        4. No explanations, just the JSON array
        
        Example format: [{{"field1": "value1", "field2": "value2"}}, ...]
        """
        response = await self.generate_text(prompt, json_mode=True)
        return {"data": response}
    
    async def summarize_document(self, text: str) -> dict:
        prompt = f"""
        Analyze this document and provide a JSON response with:
        
        {{
            "summary": "2-3 sentence summary of the document",
            "key_points": ["point 1", "point 2", "point 3", "point 4", "point 5"],
            "main_topics": ["topic 1", "topic 2", "topic 3"]
        }}
        
        Document content:
        {text[:4000]}{'...' if len(text) > 4000 else ''}
        
        Return ONLY the JSON, no explanations.
        """
        response = await self.generate_text(prompt, json_mode=True)
        return {"summary": response}

gemini_client = GeminiClient()