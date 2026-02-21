from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class AppSessionBase(BaseModel):
    username: str
    role: str

class AppSessionCreate(AppSessionBase):
    pass

class VehicleBase(BaseModel):
    name: str
    length: float
    width: float
    height: float
    max_weight_kg: float

class VehicleCreate(VehicleBase):
    pass

class Vehicle(VehicleBase):
    id: int

    class Config:
        from_attributes = True

class InventoryProductBase(BaseModel):
    name: str
    weight_kg: float
    price_per_kg: float
    volume_m3: float

class InventoryProductCreate(InventoryProductBase):
    pass

class InventoryProduct(InventoryProductBase):
    id: int
    last_updated: datetime

    class Config:
        from_attributes = True

class OrderBase(BaseModel):
    username: str
    product_id: int
    quantity_kg: float

class OrderCreate(OrderBase):
    pass

class Order(OrderBase):
    id: int
    order_date: datetime
    status: str

    class Config:
        from_attributes = True

class ChatMessageBase(BaseModel):
    username: str
    role: str
    message: str

class ChatMessageCreate(ChatMessageBase):
    pass

class ChatMessage(ChatMessageBase):
    id: int
    timestamp: datetime

    class Config:
        from_attributes = True

class AuditLogBase(BaseModel):
    action: str
    username: str
    role: str
    details: str

class AuditLogCreate(AuditLogBase):
    pass

class AuditLog(AuditLogBase):
    id: int
    timestamp: datetime

    class Config:
        from_attributes = True
