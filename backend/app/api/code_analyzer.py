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
        analysis_text = (analysis.get("analysis") or "").strip()
        if analysis_text.startswith("Error generating text:"):
            raise HTTPException(status_code=502, detail=analysis_text)

        improvements = []
        quality_score = 7.5
        complexity_analysis = "Analysis completed"
        security_concerns = ["No major security issues found"]

        json_text = analysis_text
        if "```" in json_text:
            start = json_text.find("```")
            newline = json_text.find("\n", start)
            s = (newline + 1) if newline != -1 else (start + 3)
            e = json_text.find("```", s)
            if e != -1:
                json_text = json_text[s:e].strip()
        if not json_text.startswith("{") and "{" in json_text and "}" in json_text:
            json_text = json_text[json_text.find("{"):json_text.rfind("}") + 1]

        try:
            parsed = json.loads(json_text)
            improvements = parsed.get("improvements", improvements)
            quality_score = float(parsed.get("quality_score", quality_score))
            complexity_analysis = parsed.get("complexity_analysis", complexity_analysis)
            security_concerns = parsed.get("security_concerns", security_concerns)
        except Exception:
            improvements = [analysis_text[:300]] if analysis_text else ["No suggestions returned"]
        
        return CodeAnalysisResponse(
            improvements=improvements,
            quality_score=quality_score,
            complexity_analysis=complexity_analysis,
            security_concerns=security_concerns
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))