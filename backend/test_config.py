from app.core.config import settings

print(f"GEMINI_API_KEY loaded: {settings.gemini_api_key[:10]}..." if settings.gemini_api_key else "No API key found")
print(f"GEMINI_MODEL: {settings.gemini_model}")

# Test Gemini client
try:
    from app.services.gemini_client import gemini_client
    print("Gemini client initialized successfully")
except Exception as e:
    print(f"Error initializing Gemini client: {e}")