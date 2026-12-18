from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from .db import get_db, SessionLocal
from . import models, crud, schemas

router = APIRouter(prefix="/api", tags=["api"])


@router.get("/documents", response_model=List[schemas.DocumentInDB])
def list_documents(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_documents(db, skip=skip, limit=limit)


@router.get("/documents/{doc_id}", response_model=schemas.DocumentInDB)
def get_document(doc_id: int, db: Session = Depends(get_db)):
    doc = crud.get_document(db, doc_id=doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc


@router.post("/documents", response_model=schemas.DocumentInDB, status_code=201)
def create_document(doc_data: schemas.DocumentCreate, db: Session = Depends(get_db)):
    return crud.create_document(db, doc_data=doc_data)


@router.put("/documents/{doc_id}", response_model=schemas.DocumentInDB)
def update_document(doc_id: int, doc_data: schemas.DocumentUpdate, db: Session = Depends(get_db)):
    doc = crud.update_document(db, doc_id=doc_id, doc_data=doc_data)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc


@router.delete("/documents/{doc_id}", status_code=204)
def delete_document(doc_id: int, db: Session = Depends(get_db)):
    success = crud.delete_document(db, doc_id=doc_id)
    if not success:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"detail": "Document deleted successfully"}


# Also add item CRUD routes
@router.get("/items", response_model=List[schemas.ItemInDB])
def list_items(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_items(db, skip=skip, limit=limit)


@router.post("/items", response_model=schemas.ItemInDB, status_code=201)
def create_item(item_data: schemas.ItemCreate, db: Session = Depends(get_db)):
    return crud.create_item(db, item_data=item_data)


@router.get("/items/{item_id}", response_model=schemas.ItemInDB)
def get_item(item_id: int, db: Session = Depends(get_db)):
    item = crud.get_item(db, item_id=item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item


@router.put("/items/{item_id}", response_model=schemas.ItemInDB)
def update_item(item_id: int, item_data: schemas.ItemCreate, db: Session = Depends(get_db)):
    item = crud.update_item(db, item_id=item_id, item_data=item_data)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item


@router.delete("/items/{item_id}", status_code=204)
def delete_item(item_id: int, db: Session = Depends(get_db)):
    success = crud.delete_item(db, item_id=item_id)
    if not success:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"detail": "Item deleted successfully"}