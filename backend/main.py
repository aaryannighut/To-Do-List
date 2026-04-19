from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Field, SQLModel, create_engine, Session, select, text
from typing import List, Optional
from datetime import datetime
from contextlib import asynccontextmanager

# Database Configuration
sqlite_file_name = "database.sqlite"
sqlite_url = f"sqlite:///{sqlite_file_name}"
connect_args = {"check_same_thread": False}
engine = create_engine(sqlite_url, connect_args=connect_args)

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)
    # Simple migration: Add columns if they don't exist
    with engine.connect() as conn:
        # Check Priority
        try:
            conn.execute(text("ALTER TABLE task ADD COLUMN priority VARCHAR DEFAULT 'Medium'"))
            conn.commit()
        except:
            pass # Column already exists
        
        # Check Description
        try:
            conn.execute(text("ALTER TABLE task ADD COLUMN description VARCHAR"))
            conn.commit()
        except:
            pass # Column already exists

def get_session():
    with Session(engine) as session:
        yield session

# Data Models
class TaskBase(SQLModel):
    title: str
    description: Optional[str] = None
    completed: bool = Field(default=False)
    deadline: Optional[datetime] = Field(default=None)
    priority: str = Field(default="Medium") # Low, Medium, High

class Task(TaskBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)

class TaskCreate(TaskBase):
    pass

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield

# FastAPI App
app = FastAPI(lifespan=lifespan)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API Endpoints
@app.post("/tasks", response_model=Task)
def create_task(task_input: TaskCreate, session: Session = Depends(get_session)):
    # Explicitly print for debugging
    print(f"Creating task with priority: {task_input.priority}")
    db_task = Task.model_validate(task_input)
    session.add(db_task)
    session.commit()
    session.refresh(db_task)
    return db_task

@app.get("/tasks", response_model=List[Task])
def read_tasks(session: Session = Depends(get_session)):
    tasks = session.exec(select(Task)).all()
    return tasks

@app.put("/tasks/{task_id}", response_model=Task)
def update_task(task_id: int, updated_task: TaskCreate, session: Session = Depends(get_session)):
    db_task = session.get(Task, task_id)
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task_data = updated_task.model_dump(exclude_unset=True)
    for key, value in task_data.items():
        setattr(db_task, key, value)
    
    session.add(db_task)
    session.commit()
    session.refresh(db_task)
    return db_task

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, session: Session = Depends(get_session)):
    db_task = session.get(Task, task_id)
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    session.delete(db_task)
    session.commit()
    return {"ok": True}

@app.delete("/tasks-clear-all")
def clear_all(session: Session = Depends(get_session)):
    session.exec(text("DELETE FROM task"))
    session.commit()
    return {"ok": True}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
