import os
import math
import re
from typing import List, Dict, Any, Optional
from app.models import CandidateMetadata, CandidateChunk, Citation

# Fast Custom Embedding Function to prevent ChromaDB from downloading heavy ONNX models on-the-fly
class FastEmbeddingFunction:
    name = "fast_embedding"
    
    def __call__(self, input: List[str]) -> List[List[float]]:
        embeddings = []
        for text in input:
            vec = [0.0] * 128
            words = re.findall(r'\b\w+\b', text.lower())
            for w in words:
                idx = abs(hash(w)) % 128
                vec[idx] += 1.0
            norm = math.sqrt(sum(x * x for x in vec)) or 1.0
            embeddings.append([x / norm for x in vec])
        return embeddings

    def name(self) -> str:
        return "fast_embedding"

class LocalRAGIndex:
    def __init__(self):
        self.chunks_db: List[Dict[str, Any]] = []
        self.chroma_collection = None
        self._init_chroma()

    def _init_chroma(self):
        try:
            import chromadb
            # Persistent client stores physical database files in backend/chroma_db directory on disk
            db_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "chroma_db")
            client = chromadb.PersistentClient(path=db_path)
            self.chroma_collection = client.get_or_create_collection(
                name="resume_chunks",
                embedding_function=FastEmbeddingFunction(),
                metadata={"hnsw:space": "cosine"}
            )
            print(f"ChromaDB Persistent Client initialized at: {db_path}")
        except Exception as e:
            print(f"ChromaDB local hybrid active: {e}")
            self.chroma_collection = None

    def add_candidate_resumes(self, candidates: List[CandidateMetadata]):
        for cand in candidates:
            self.chunks_db = [c for c in self.chunks_db if c["candidate_id"] != cand.id]
            
            for chunk in cand.chunks:
                doc_item = {
                    "chunk_id": chunk.chunk_id,
                    "candidate_id": cand.id,
                    "candidate_name": cand.name,
                    "section": chunk.section,
                    "content": chunk.content,
                    "raw_cand": cand
                }
                self.chunks_db.append(doc_item)

                if self.chroma_collection:
                    try:
                        self.chroma_collection.add(
                            documents=[chunk.content],
                            metadatas=[{
                                "candidate_id": cand.id,
                                "candidate_name": cand.name,
                                "section": chunk.section,
                                "chunk_id": chunk.chunk_id
                            }],
                            ids=[f"{cand.id}_{chunk.chunk_id}"]
                        )
                    except Exception as ex:
                        pass

    def retrieve_relevant_chunks(
        self,
        query: str,
        candidate_id: Optional[str] = None,
        top_k: int = 4
    ) -> List[Citation]:
        cand_chunks = self.chunks_db
        if candidate_id:
            cand_chunks = [c for c in self.chunks_db if c["candidate_id"] == candidate_id]

        if not cand_chunks:
            return []

        query_words = set(re.findall(r'\b\w+\b', query.lower()))

        scored_chunks = []
        for c in cand_chunks:
            content_lower = c["content"].lower()
            words = re.findall(r'\b\w+\b', content_lower)
            if not words:
                continue

            matches = sum(1 for w in query_words if w in content_lower)
            tf_score = matches / (len(query_words) + 1)
            section_bonus = 0.25 if c["section"] in ["Work Experience", "Skills", "Projects"] else 0.0

            final_score = tf_score + section_bonus
            scored_chunks.append((final_score, c))

        scored_chunks.sort(key=lambda x: x[0], reverse=True)
        top_results = scored_chunks[:top_k]

        citations = []
        for score, item in top_results:
            quote_text = item["content"]
            if len(quote_text) > 300:
                quote_text = quote_text[:300] + "..."
            citations.append(Citation(
                quote=quote_text,
                section=item["section"]
            ))

        return citations

rag_index = LocalRAGIndex()
