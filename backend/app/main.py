from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="AI-SRE")

# Allow the Vite/React frontend to call this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"], # allows frontend to connect with backend
    allow_credentials=True, # allows to send cookies, tokens, etc.
    allow_methods=["*"], # allows all methods (GET, POST, DELETE, PUT, OPTIONS)
    allow_headers=["*"], # allows all headers
)


# this will take a message as input from frontend and return it back to frontend
class MessagePayload(BaseModel):
    message: str


# health check endpoint (GET) which tells if the backend is running or not
@app.get("/health")
def health():
    return {"status": "ok"}


# echo endpoint (POST) which will take a message as input from frontend and return it back to frontend
@app.post("/echo")
def echo(payload: MessagePayload):
    return {"reply": f"Backend received: {payload.message}", "status": "ok"}
