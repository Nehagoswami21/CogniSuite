import json
import csv
import io
from typing import List, Dict, Any
from app.services.gemini_client import gemini_client

class DataWorkflowService:
    async def generate_structured_data(self, description: str, count: int) -> Dict[str, Any]:
        try:
            result = await gemini_client.generate_data_schema(description, count)
            # Parse the generated data
            data_text = result.get("data", "[]")
            
            # Try to extract JSON from the response
            try:
                if "```" in data_text:
                    start = data_text.find("```")
                    newline = data_text.find("\n", start)
                    json_start = (newline + 1) if newline != -1 else (start + 3)
                    json_end = data_text.find("```", json_start)
                    if json_end != -1:
                        data_text = data_text[json_start:json_end].strip()
                
                data = json.loads(data_text)
                if not isinstance(data, list):
                    data = [data]
                
                # Infer schema
                schema = {}
                if data:
                    for key, value in data[0].items():
                        schema[key] = type(value).__name__
                
                return {"data": data, "schema": schema}
            except json.JSONDecodeError:
                # Fallback: create sample data
                sample_data = [{"id": i, "description": f"Sample {i}"} for i in range(count)]
                return {"data": sample_data, "schema": {"id": "int", "description": "str"}}
                
        except Exception as e:
            # Fallback data
            sample_data = [{"id": i, "error": str(e)} for i in range(count)]
            return {"data": sample_data, "schema": {"id": "int", "error": "str"}}
    
    def export_to_csv(self, data: List[Dict[str, Any]]) -> str:
        if not data:
            return ""
        
        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=data[0].keys())
        writer.writeheader()
        writer.writerows(data)
        return output.getvalue()

data_workflow_service = DataWorkflowService()