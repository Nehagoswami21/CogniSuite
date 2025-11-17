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
        Create an accurate SVG representation of: {request.prompt}
        
        CRITICAL: Analyze the request and create the most accurate visual representation.
        
        For objects (car, house, tree, etc.): Draw the recognizable shape with key features
        For icons (home, user, settings, etc.): Use standard icon conventions
        For abstract concepts: Use symbolic representation
        
        Technical requirements:
        - Return ONLY the SVG code, no explanations
        - Use width="300" height="200" xmlns="http://www.w3.org/2000/svg"
        - Use appropriate shapes: <rect>, <circle>, <path>, <polygon>, <line>
        - Include key visual elements that make it recognizable
        - Use realistic proportions and positioning
        
        Example for "car":
        <svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
          <rect x="50" y="120" width="200" height="40" fill="#3b82f6" rx="5"/>
          <rect x="80" y="100" width="140" height="30" fill="#1e40af" rx="3"/>
          <circle cx="100" cy="170" r="15" fill="#374151"/>
          <circle cx="200" cy="170" r="15" fill="#374151"/>
        </svg>
        """
        
        # Add timeout for faster response
        import asyncio
        try:
            svg_response = await asyncio.wait_for(
                gemini_client.generate_text(prompt), 
                timeout=10.0
            )
        except asyncio.TimeoutError:
            # Create a basic representation based on common keywords
            prompt_lower = request.prompt.lower()
            if any(word in prompt_lower for word in ['car', 'vehicle', 'auto']):
                svg_response = '''<svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
                    <rect x="50" y="120" width="200" height="40" fill="#3b82f6" rx="5"/>
                    <rect x="80" y="100" width="140" height="30" fill="#1e40af" rx="3"/>
                    <circle cx="100" cy="170" r="15" fill="#374151"/>
                    <circle cx="200" cy="170" r="15" fill="#374151"/>
                </svg>'''
            elif any(word in prompt_lower for word in ['house', 'home', 'building']):
                svg_response = '''<svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
                    <rect x="75" y="100" width="150" height="80" fill="#fbbf24"/>
                    <polygon points="75,100 150,50 225,100" fill="#dc2626"/>
                    <rect x="120" y="130" width="30" height="50" fill="#8b5cf6"/>
                    <rect x="170" y="120" width="25" height="25" fill="#06b6d4"/>
                </svg>'''
            elif any(word in prompt_lower for word in ['tree', 'plant']):
                svg_response = '''<svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
                    <rect x="140" y="120" width="20" height="60" fill="#92400e"/>
                    <circle cx="150" cy="100" r="40" fill="#16a34a"/>
                    <circle cx="130" cy="80" r="25" fill="#15803d"/>
                    <circle cx="170" cy="85" r="30" fill="#15803d"/>
                </svg>'''
            else:
                svg_response = f'''<svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
                    <rect width="300" height="200" fill="#f8fafc" stroke="#e2e8f0" stroke-width="2" rx="8"/>
                    <text x="150" y="100" text-anchor="middle" fill="#64748b" font-family="Arial" font-size="16">{request.prompt[:20]}</text>
                </svg>'''
        
        # Extract SVG from response
        svg_content = svg_response.strip()
        
        # Clean up the response
        if "```svg" in svg_content:
            start = svg_content.find("```svg") + 6
            end = svg_content.find("```", start)
            svg_content = svg_content[start:end].strip()
        elif "```" in svg_content:
            start = svg_content.find("```") + 3
            end = svg_content.find("```", start)
            svg_content = svg_content[start:end].strip()
        
        if "<svg" in svg_content:
            start = svg_content.find("<svg")
            end = svg_content.find("</svg>") + 6
            svg_content = svg_content[start:end]
        
        # Validation with smarter fallback
        if not svg_content.startswith("<svg") or not svg_content.endswith("</svg>"):
            prompt_lower = request.prompt.lower()
            if any(word in prompt_lower for word in ['star', 'rating']):
                svg_content = '''<svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
                    <polygon points="150,50 165,90 210,90 175,115 190,155 150,130 110,155 125,115 90,90 135,90" fill="#fbbf24"/>
                </svg>'''
            elif any(word in prompt_lower for word in ['heart', 'love']):
                svg_content = '''<svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
                    <path d="M150,170 C120,140 80,120 80,90 C80,70 95,50 120,50 C135,50 150,60 150,60 C150,60 165,50 180,50 C205,50 220,70 220,90 C220,120 180,140 150,170 Z" fill="#ef4444"/>
                </svg>'''
            else:
                svg_content = f'''<svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
                    <rect width="300" height="200" fill="#3b82f6" rx="8"/>
                    <circle cx="150" cy="100" r="40" fill="white" opacity="0.9"/>
                    <text x="150" y="160" text-anchor="middle" fill="white" font-family="Arial" font-size="14">{request.prompt[:20]}</text>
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
        Suggest 5 harmonious hex colors for: {request.context}
        
        Return ONLY a JSON array of hex color codes:
        ["#FF5733", "#33FF57", "#3357FF", "#FF33F5", "#F5FF33"]
        
        No explanations, just the array.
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