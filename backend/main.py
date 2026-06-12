from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import transcribe, structure, ideas
from models.database import init_db

app = FastAPI(title="Ideaflow API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(transcribe.router, prefix="/api")
app.include_router(structure.router, prefix="/api")
app.include_router(ideas.router, prefix="/api")

@app.on_event("startup")
def startup():
    init_db()

@app.get("/")
def root():
    return {"status": "ideaflow api running"}