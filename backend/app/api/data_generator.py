from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from app.models.schemas import DataGenerationRequest, DataGenerationResponse
from app.services.data_workflow import data_workflow_service
import io

router = APIRouter(prefix="/api", tags=["data-generator"])

@router.post("/generate-data", response_model=DataGenerationResponse)
async def generate_data(request: DataGenerationRequest):
    try:
        result = await data_workflow_service.generate_structured_data(
            request.description, 
            request.record_count
        )
        return DataGenerationResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/export-csv")
async def export_csv(request: DataGenerationRequest):
    try:
        result = await data_workflow_service.generate_structured_data(
            request.description, 
            request.record_count
        )
        csv_content = data_workflow_service.export_to_csv(result["data"])
        
        return StreamingResponse(
            io.StringIO(csv_content),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=generated_data.csv"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))