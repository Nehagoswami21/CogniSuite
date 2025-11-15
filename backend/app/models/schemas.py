from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class DataGenerationRequest(BaseModel):
    description: str
    record_count: int = 10

class DataGenerationResponse(BaseModel):
    data: List[Dict[str, Any]]
    schema: Dict[str, str]

class DocumentUploadResponse(BaseModel):
    file_id: str
    filename: str
    file_type: str
    upload_time: datetime

class DocumentInspectionRequest(BaseModel):
    file_id: str

class DocumentInspectionResponse(BaseModel):
    summary: str
    key_points: List[str]
    metadata: Dict[str, Any]
    text_content: str

class CodeAnalysisRequest(BaseModel):
    code: str
    language: Optional[str] = None

class CodeAnalysisResponse(BaseModel):
    improvements: List[str]
    quality_score: float
    complexity_analysis: str
    security_concerns: List[str]

class VoiceCommandRequest(BaseModel):
    audio_data: str  # base64 encoded

class VoiceCommandResponse(BaseModel):
    transcription: str
    response: str
    audio_response: str  # base64 encoded audio
    action_taken: Optional[str] = None

class SVGGenerationRequest(BaseModel):
    prompt: str

class SVGGenerationResponse(BaseModel):
    svg_content: str
    description: str

class ColorSuggestionRequest(BaseModel):
    context: str

class ColorSuggestionResponse(BaseModel):
    colors: List[str]
    palette_name: str

class SVGOptimizationRequest(BaseModel):
    svg_content: str

class SVGOptimizationResponse(BaseModel):
    optimized_svg: str
    size_reduction: float