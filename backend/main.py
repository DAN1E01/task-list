from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.tasks import router as tasks_router


app = FastAPI(
    title="Task List API",
    description="API REST para gestión de tareas - Sistema básico con FastAPI y PostgreSQL",
    version="1.0.0",
    docs_url="/docs",     
    redoc_url="/redoc"    
)



app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],        
    allow_credentials=True,
    allow_methods=["*"],        
    allow_headers=["*"],
)



app.include_router(tasks_router)



@app.get("/", tags=["Health"])
def health_check():

    return {
        "status": "ok",
        "message": "Task List API is running",
        "version": "1.0.0"
    }
