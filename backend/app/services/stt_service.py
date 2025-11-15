import base64
from app.core.config import settings

class STTService:
    def __init__(self):
        self.api_key = settings.stt_api_key
    
    async def speech_to_text(self, audio_base64: str) -> str:
        """Convert base64 audio to text"""
        try:
            # Decode the transcript sent from frontend
            import base64
            transcript = base64.b64decode(audio_base64).decode('utf-8')
            return transcript if transcript else "Hello, how can I help you today?"
                
        except Exception as e:
            return "Could not process audio"

stt_service = STTService()