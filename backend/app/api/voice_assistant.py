from fastapi import APIRouter, HTTPException
from app.models.schemas import VoiceCommandRequest, VoiceCommandResponse
from app.services.gemini_client import gemini_client
from app.services.stt_service import stt_service
from app.services.tts_service import tts_service

router = APIRouter(prefix="/api", tags=["voice-assistant"])

@router.post("/voice-command", response_model=VoiceCommandResponse)
async def process_voice_command(request: VoiceCommandRequest):
    try:
        # Convert speech to text using STT service
        transcription = await stt_service.speech_to_text(request.audio_data)
        
        # Generate dynamic AI response using Gemini
        prompt = f"""You are a helpful voice assistant. The user said: "{transcription}"
        
Provide a natural, conversational response that directly addresses their request. 
Keep responses concise but helpful, as this will be converted to speech.
If they're asking for information, provide accurate and useful details.
If they're asking for help with tasks, offer practical guidance."""
        
        ai_response = await gemini_client.generate_text(prompt)
        
        # Convert response to speech
        audio_response = await tts_service.text_to_speech(ai_response)
        
        # Determine action taken based on transcription
        action_taken = None
        transcription_lower = transcription.lower()
        if any(word in transcription_lower for word in ["time", "clock"]):
            action_taken = "Provided time information"
        elif any(word in transcription_lower for word in ["weather", "temperature"]):
            action_taken = "Provided weather information"
        elif any(word in transcription_lower for word in ["help", "assist"]):
            action_taken = "Provided assistance"
        elif "?" in transcription or any(word in transcription_lower for word in ["what", "how", "when", "where", "why"]):
            action_taken = "Answered question"
        
        return VoiceCommandResponse(
            transcription=transcription,
            response=ai_response,
            audio_response=audio_response,
            action_taken=action_taken
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))