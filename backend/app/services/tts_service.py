import base64
import io
from app.core.config import settings

class TTSService:
    def __init__(self):
        self.api_key = settings.tts_api_key
    
    async def text_to_speech(self, text: str, language: str = 'en') -> str:
        """Convert text to speech and return base64 encoded audio"""
        try:
            from gtts import gTTS
            # Create TTS object
            tts = gTTS(text=text, lang=language, slow=False)
            
            # Save to bytes buffer
            audio_buffer = io.BytesIO()
            tts.write_to_fp(audio_buffer)
            audio_buffer.seek(0)
            
            # Convert to base64
            audio_base64 = base64.b64encode(audio_buffer.read()).decode('utf-8')
            return audio_base64
            
        except ImportError:
            # Fallback: return empty audio if gTTS not available
            return ""
        except Exception as e:
            # Return empty audio on error to prevent 500
            return ""

tts_service = TTSService()