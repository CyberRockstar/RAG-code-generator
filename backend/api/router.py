from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from . import crud, models, schemas, deps

router = APIRouter()

@router.post("/", response_model=schemas.DocumentInDB, status_code=status.HTTP_201_CREATED)
async def create_document(doc: schemas.DocumentCreate, db: Session = Depends(deps.get_db)):
    return crud.create_document(db=db, doc=doc)

@router.get("/", response_model=List[schemas.DocumentInDB])
async def read_documents(skip: int = 0, limit: int = 100, db: Session = Depends(deps.get_db)):
    return crud.get_documents(db=db, skip=skip, limit=limit)

@router.get("/{doc_id}", response_model=schemas.DocumentInDB)
async def read_document(doc_id: int, db: Session = Depends(deps.get_db)):
    db_doc = crud.get_document(db=db, doc_id=doc_id)
    if db_doc is None:
        raise HTTPException(status_code=404, detail="Document not found")
    return db_doc

@router.put("/{doc_id}", response_model=schemas.DocumentInDB)
async def update_document(doc_id: int, doc: schemas.DocumentCreate, db: Session = Depends(deps.get_db)):
    db_doc = crud.update_document(db=db, doc_id=doc_id, doc=doc)
    if db_doc is None:
        raise HTTPException(status_code=404, detail="Document not found")
    return db_doc

@router.delete("/{doc_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(doc_id: int, db: Session = Depends(deps.get_db)):
    success = crud.delete_document(db=db, doc_id=doc_id)
    if not success:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"ok": True}
