from typing import List
from sqlalchemy.orm import Session
from .models import Document, Item
from .schemas import DocumentCreate, DocumentUpdate, ItemCreate


def create_document(db: Session, doc_data: DocumentCreate) -> Document:
    doc = Document(**doc_data.dict())
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc

def get_document(db: Session, doc_id: int) -> Document:
    return db.query(Document).filter(Document.id == doc_id).first()

def get_documents(db: Session, skip: int = 0, limit: int = 100) -> List[Document]:
    return db.query(Document).offset(skip).limit(limit).all()

def update_document(db: Session, doc_id: int, doc_data: DocumentUpdate) -> Document:
    db_doc = db.query(Document).filter(Document.id == doc_id).first()
    if not db_doc:
        return None
    update_data = doc_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_doc, field, value)
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)
    return db_doc

def delete_document(db: Session, doc_id: int) -> bool:
    db_doc = db.query(Document).filter(Document.id == doc_id).first()
    if not db_doc:
        return False
    db.delete(db_doc)
    db.commit()
    return True


# CRUD operations for Items
def create_item(db: Session, item_data: ItemCreate) -> Item:
    item = Item(**item_data.dict())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

def get_item(db: Session, item_id: int) -> Item:
    return db.query(Item).filter(Item.id == item_id).first()

def get_items(db: Session, skip: int = 0, limit: int = 100) -> List[Item]:
    return db.query(Item).offset(skip).limit(limit).all()

def update_item(db: Session, item_id: int, item_data: ItemCreate) -> Item:
    db_item = db.query(Item).filter(Item.id == item_id).first()
    if not db_item:
        return None
    db_item.name = item_data.name
    db_item.description = item_data.description
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

def delete_item(db: Session, item_id: int) -> bool:
    db_item = db.query(Item).filter(Item.id == item_id).first()
    if not db_item:
        return False
    db.delete(db_item)
    db.commit()
    return True