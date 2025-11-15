from fastapi import APIRouter, HTTPException
from app.models.schemas import (
    SVGGenerationRequest, SVGGenerationResponse,
    ColorSuggestionRequest, ColorSuggestionResponse,
    SVGOptimizationRequest, SVGOptimizationResponse
)
from app.services.gemini_client import gemini_client
import re

router = APIRouter(prefix="/api", tags=["svg-editor"])

@router.post("/generate-svg", response_model=SVGGenerationResponse)
async def generate_svg(request: SVGGenerationRequest):
    try:
        prompt = f"""
        Generate a clean, simple SVG based on this description: {request.prompt}
        
        Return only the SVG code without any explanation.
        Make it scalable and well-structured.
        """
        
        svg_response = await gemini_client.generate_text(prompt)
        
        # Extract SVG from response
        svg_content = svg_response
        if "<svg" in svg_response:
            start = svg_response.find("<svg")
            end = svg_response.find("</svg>") + 6
            svg_content = svg_response[start:end]
        else:
            # Fallback SVG
            svg_content = '''<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
                <circle cx="100" cy="100" r="50" fill="#3B82F6" stroke="#1E40AF" stroke-width="2"/>
                <text x="100" y="105" text-anchor="middle" fill="white" font-family="Arial" font-size="14">Generated</text>
            </svg>'''
        
        return SVGGenerationResponse(
            svg_content=svg_content,
            description=f"SVG generated from: {request.prompt}"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/suggest-colors", response_model=ColorSuggestionResponse)
async def suggest_colors(request: ColorSuggestionRequest):
    try:
        prompt = f"""
        Suggest 4-6 harmonious colors for this context: {request.context}
        
        Return colors as hex codes in a JSON array format.
        """
        
        color_response = await gemini_client.generate_text(prompt)
        
        # Default color palette
        colors = ["#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6"]
        palette_name = "Default Palette"
        
        # Try to extract colors from response
        hex_pattern = r'#[0-9A-Fa-f]{6}'
        found_colors = re.findall(hex_pattern, color_response)
        if found_colors:
            colors = found_colors[:6]
            palette_name = f"Generated for: {request.context}"
        
        return ColorSuggestionResponse(
            colors=colors,
            palette_name=palette_name
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/optimize-svg", response_model=SVGOptimizationResponse)
async def optimize_svg(request: SVGOptimizationRequest):
    try:
        original_size = len(request.svg_content)
        
        # Simple optimization: remove extra whitespace and comments
        optimized = re.sub(r'\s+', ' ', request.svg_content)
        optimized = re.sub(r'<!--.*?-->', '', optimized)
        optimized = optimized.strip()
        
        new_size = len(optimized)
        size_reduction = ((original_size - new_size) / original_size) * 100 if original_size > 0 else 0
        
        return SVGOptimizationResponse(
            optimized_svg=optimized,
            size_reduction=round(size_reduction, 2)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))