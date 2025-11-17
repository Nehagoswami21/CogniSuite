import chromadb
from chromadb.config import Settings as ChromaSettings
from app.core.config import settings
import uuid
from typing import List, Dict, Any

class ChromaService:
    def __init__(self):
        self.client = chromadb.PersistentClient(
            path=settings.chroma_persist_dir,
            settings=ChromaSettings(anonymized_telemetry=False)
        )
        self.collection = self.client.get_or_create_collection("documents")
    
    async def add_document(self, text: str, metadata: Dict[str, Any]) -> str:
        doc_id = str(uuid.uuid4())
        self.collection.add(
            documents=[text],
            metadatas=[metadata],
            ids=[doc_id]
        )
        return doc_id
    
    async def add_document_with_id(self, doc_id: str, text: str, metadata: Dict[str, Any]) -> str:
        self.collection.add(
            documents=[text],
            metadatas=[metadata],
            ids=[doc_id]
        )
        return doc_id
    
    async def search_documents(self, query: str, n_results: int = 5) -> List[Dict]:
        results = self.collection.query(
            query_texts=[query],
            n_results=n_results
        )
        return {
            "documents": results["documents"][0] if results["documents"] else [],
            "metadatas": results["metadatas"][0] if results["metadatas"] else [],
            "distances": results["distances"][0] if results["distances"] else []
        }
    
    async def get_document(self, doc_id: str) -> Dict:
        results = self.collection.get(ids=[doc_id])
        if results["documents"]:
            return {
                "document": results["documents"][0],
                "metadata": results["metadatas"][0]
            }
        return None

chroma_service = ChromaService()