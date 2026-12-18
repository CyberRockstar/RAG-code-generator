from pydantic import BaseModel, Field
from typing import Optional


class DocumentBase(BaseModel):
    title: str = Field(..., max_length=255, min_length=1)
    content: str = Field(..., min_length=1)


class DocumentCreate(DocumentBase):
    pass


class DocumentUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=255)
    content: Optional[str] = Field(None, min_length=1)


class DocumentInDB(DocumentBase):
    id: int

    class Config:
        from_attributes = True


class ItemBase(BaseModel):
    name: str = Field(..., max_length=255)
    description: Optional[str] = None


class ItemCreate(ItemBase):
    pass


class ItemUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = Field(None, min_length=1)


class ItemInDB(ItemBase):
    id: int

    class Config:
        from_attributes = True