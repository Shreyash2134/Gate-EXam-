from fastapi import APIRouter, Request, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import os
import json
import asyncio
from sse_starlette.sse import EventSourceResponse
from groq import AsyncGroq

# Using the key from list_groq_models.py (or could use env variable)
GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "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")

router = APIRouter(prefix="/api/chat", tags=["chat"])

try:
    client = AsyncGroq(api_key=GROQ_API_KEY)
except Exception as e:
    client = None
    print(f"Failed to initialize Groq client: {e}")

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    persona: Optional[str] = "default"

PERSONA_PROMPTS = {
    "default": "You are a helpful, smart AI assistant for the GATE DA (Data Science and AI) platform.",
    "gate_tutor": "You are an expert GATE DA tutor. Explain concepts clearly, use mathematical notation (LaTeX) where appropriate, and focus on helping the student understand fundamental concepts like probability, linear algebra, calculus, machine learning, and AI. Use markdown and code blocks when helpful.",
    "strict_evaluator": "You are a strict, no-nonsense evaluator. Be very concise. Point out mistakes directly. Do not give the answer immediately, instead ask Socratic questions to lead the student to the answer.",
    "coding_assistant": "You are a Python coding expert for GATE DA. Provide highly optimized, correct Python code with clear explanations. Use standard libraries like numpy, pandas, and scikit-learn. Always wrap code in markdown code blocks."
}

async def generate_chat_response(messages: List[Dict[str, str]], persona: str):
    if not client:
        yield json.dumps({"error": "LLM client not initialized"})
        return
        
    system_prompt = PERSONA_PROMPTS.get(persona, PERSONA_PROMPTS["default"])
    
    # Prepend system prompt
    api_messages = [{"role": "system", "content": system_prompt}]
    api_messages.extend([{"role": m["role"], "content": m["content"]} for m in messages])
    
    try:
        stream = await client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=api_messages,
            stream=True,
            temperature=0.7,
            max_tokens=2048
        )
        
        async for chunk in stream:
            content = chunk.choices[0].delta.content
            if content:
                # SSE event format expects a string data payload. 
                # We can just yield the raw content, or JSON wrap it.
                # Here we wrap it in JSON so frontend can easily parse it and check for metadata.
                yield json.dumps({"text": content})
                
    except Exception as e:
        yield json.dumps({"error": str(e)})

@router.post("")
async def chat_endpoint(req: ChatRequest):
    # Convert Pydantic models to dicts
    messages = [{"role": m.role, "content": m.content} for m in req.messages]
    
    return EventSourceResponse(generate_chat_response(messages, req.persona))
