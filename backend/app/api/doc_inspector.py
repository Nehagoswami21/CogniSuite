from fastapi import APIRouter, UploadFile, File, HTTPException
from app.models.schemas import DocumentUploadResponse, DocumentInspectionRequest, DocumentInspectionResponse
from app.services.chroma_service import chroma_service
from app.services.gemini_client import gemini_client
import PyPDF2
from docx import Document
import uuid
from datetime import datetime
import io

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
        
        # Store in ChromaDB
        metadata = {
            "filename": file.filename,
            "file_type": file.content_type,
            "upload_time": datetime.now().isoformat(),
            "file_size": len(content)
        }
        
        await chroma_service.add_document(text_content, metadata)
        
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
        
        # Parse analysis (simplified)
        summary = "Document analysis completed"
        key_points = ["Key point 1", "Key point 2", "Key point 3"]
        
        return DocumentInspectionResponse(
            summary=summary,
            key_points=key_points,
            metadata=metadata,
            text_content=text_content[:1000] + "..." if len(text_content) > 1000 else text_content
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))