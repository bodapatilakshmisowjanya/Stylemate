from typing import List, Optional
from pydantic import BaseModel

class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    gender_preference: str = "All"

class UserLogin(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

class ProductOut(BaseModel):
    id: int
    title: str
    brand: str
    gender: str
    category: str
    subcategory: str
    color: str
    price: float
    mrp: float
    discount: int
    rating: float
    image: Optional[str] = None
    tags: str
    stock: int
    sizes: str

    class Config:
        from_attributes = True

class ProductWithReason(ProductOut):
    reason: str = "Recommended for you"
    score: float = 0

class CartCreate(BaseModel):
    product_id: int
    size: str = "M"
    quantity: int = 1

class WishlistCreate(BaseModel):
    product_id: int

class EventCreate(BaseModel):
    product_id: int
    event_type: str = "view"
    query: Optional[str] = None

class OrderCreate(BaseModel):
    address: str = "Demo address"