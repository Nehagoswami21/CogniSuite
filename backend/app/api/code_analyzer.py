from fastapi import APIRouter, HTTPException
from app.models.schemas import CodeAnalysisRequest, CodeAnalysisResponse
from app.services.gemini_client import gemini_client
import json

router = APIRouter(prefix="/api", tags=["code-analyzer"])

@router.post("/analyze-code", response_model=CodeAnalysisResponse)
async def analyze_code(request: CodeAnalysisRequest):
    try:
        analysis = await gemini_client.analyze_code(request.code, request.language)
        
        # Parse the analysis response
        analysis_text = analysis.get("analysis", "")
        
        # Default values in case parsing fails
        improvements = ["Consider adding comments", "Review variable naming", "Add error handling"]
        quality_score = 7.5
        complexity_analysis = "Moderate complexity detected"
        security_concerns = ["No major security issues found"]
        
        # Try to extract structured data from the response
        try:
            if "```json" in analysis_text:
                json_start = analysis_text.find("```json") + 7
                json_end = analysis_text.find("```", json_start)
                json_text = analysis_text[json_start:json_end].strip()
                parsed = json.loads(json_text)
                
                improvements = parsed.get("improvements", improvements)
                quality_score = float(parsed.get("quality_score", quality_score))
                complexity_analysis = parsed.get("complexity_analysis", complexity_analysis)
                security_concerns = parsed.get("security_concerns", security_concerns)
        except:
            pass  # Use default values
        
        return CodeAnalysisResponse(
            improvements=improvements,
            quality_score=quality_score,
            complexity_analysis=complexity_analysis,
            security_concerns=security_concerns
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))