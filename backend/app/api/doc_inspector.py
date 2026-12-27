from fastapi import APIRouter, UploadFile, File, HTTPException
from app.models.schemas import DocumentUploadResponse, DocumentInspectionRequest, DocumentInspectionResponse
from app.services.chroma_service import chroma_service
from app.services.gemini_client import gemini_client
import PyPDF2
from docx import Document
import uuid
from datetime import datetime
import io
import json

router = APIRouter(prefix="/api", tags=["doc-inspector"])

@router.post("/upload-doc", response_model=DocumentUploadResponse)
async def upload_document(file: UploadFile = File(...)):
    try:
        file_id = str(uuid.uuid4())
        content = await file.read()
        
        # Extract text based on file type
        text_content = ""
        if file.filename.endswith('.pdf'):
            pdf_reader = PyPDF2.PdfReader(io.BytesIO(content))
            for page in pdf_reader.pages:
                text_content += page.extract_text()
        elif file.filename.endswith('.docx'):
            doc = Document(io.BytesIO(content))
            for paragraph in doc.paragraphs:
                text_content += paragraph.text + "\n"
        elif file.filename.endswith('.txt'):
            text_content = content.decode('utf-8')
        else:
            raise HTTPException(status_code=400, detail="Unsupported file type")
        
        # Store in ChromaDB with the generated file_id
        metadata = {
            "file_id": file_id,
            "filename": file.filename,
            "file_type": file.content_type,
            "upload_time": datetime.now().isoformat(),
            "file_size": len(content)
        }
        
        await chroma_service.add_document_with_id(file_id, text_content, metadata)
        
        return DocumentUploadResponse(
            file_id=file_id,
            filename=file.filename,
            file_type=file.content_type,
            upload_time=datetime.now()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/inspect-doc", response_model=DocumentInspectionResponse)
async def inspect_document(request: DocumentInspectionRequest):
    try:
        # Get document from ChromaDB
        doc_data = await chroma_service.get_document(request.file_id)
        if not doc_data:
            raise HTTPException(status_code=404, detail="Document not found")
        
        text_content = doc_data["document"]
        metadata = doc_data["metadata"]
        
        # Analyze with Gemini
        analysis = await gemini_client.summarize_document(text_content)
        
        # Parse analysis
        analysis_text = (analysis.get("summary") or "").strip()
        if analysis_text.startswith("Error generating text:"):
            raise HTTPException(status_code=502, detail=analysis_text)

        summary = "Document analysis completed"
        key_points = []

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
            summary = parsed.get("summary", summary)
            key_points = parsed.get("key_points", key_points)
        except Exception:
            lines = analysis_text.split('\n')
            if lines:
                summary = lines[0][:200] + "..." if len(lines[0]) > 200 else lines[0]
                key_points = [line.strip() for line in lines[1:6] if line.strip()]
        
        return DocumentInspectionResponse(
            summary=summary,
            key_points=key_points,
            metadata=metadata,
            text_content=text_content[:1000] + "..." if len(text_content) > 1000 else text_content
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))