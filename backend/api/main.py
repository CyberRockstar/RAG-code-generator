from fastapi import FastAPI, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from .schemas import DocumentBase, DocumentCreate, DocumentInDB
from .crud import create_document, get_document, get_documents, update_document, delete_document
from . import models, db

# Import the router with all the CRUD endpoints
from .router import router

# Initialize FastAPI app
app = FastAPI()

# Include router with /documents prefix
app.include_router(router, prefix="/documents", tags=["documents"])

# Create database tables
@app.on_event("startup")
def startup():
    pass

@app.on_event("shutdown")
def shutdown():
    pass
