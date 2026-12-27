import json
import csv
import io
from typing import List, Dict, Any
from app.services.gemini_client import gemini_client

class DataWorkflowService:
    async def generate_structured_data(self, description: str, count: int) -> Dict[str, Any]:
        result = await gemini_client.generate_data_schema(description, count)
        data_text = (result.get("data") or "").strip()

        if data_text.startswith("Error generating text:"):
            raise RuntimeError(data_text)

        # Strip markdown fences or surrounding prose around JSON array
        if "```" in data_text:
            start = data_text.find("```")
            newline = data_text.find("\n", start)
            json_start = (newline + 1) if newline != -1 else (start + 3)
            json_end = data_text.find("```", json_start)
            if json_end != -1:
                data_text = data_text[json_start:json_end].strip()

        if not data_text.startswith("[") and "[" in data_text and "]" in data_text:
            data_text = data_text[data_text.find("["):data_text.rfind("]") + 1]

        data = json.loads(data_text)
        if not isinstance(data, list):
            data = [data]

        schema = {}
        if data and isinstance(data[0], dict):
            for key, value in data[0].items():
                schema[key] = type(value).__name__

        return {"data": data, "schema": schema}
    
    def export_to_csv(self, data: List[Dict[str, Any]]) -> str:
        if not data:
            return ""
        
        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=data[0].keys())
        writer.writeheader()
        writer.writerows(data)
        return output.getvalue()

data_workflow_service = DataWorkflowService()