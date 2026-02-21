from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class AppSession(Base):
    """Stores the active users/roles for auditing purposes context (optional full impl)"""
    __tablename__ = "app_sessions"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, index=True)
    role = Column(String) # Admin or Client
    last_active = Column(DateTime, default=datetime.utcnow)

class Vehicle(Base):
    __tablename__ = "vehicles"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    length = Column(Float)
    width = Column(Float)
    height = Column(Float)
    max_weight_kg = Column(Float)

class InventoryProduct(Base):
    __tablename__ = "inventory_products"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    weight_kg = Column(Float, default=0.0)
    price_per_kg = Column(Float, default=0.0)
    volume_m3 = Column(Float, default=0.0)
    last_updated = Column(DateTime, default=datetime.utcnow)

class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, index=True)
    product_id = Column(Integer, ForeignKey("inventory_products.id"))
    quantity_kg = Column(Float)
    order_date = Column(DateTime, default=datetime.utcnow)
    status = Column(String, default="pending")
    
    product = relationship("InventoryProduct")

class ChatMessage(Base):
    __tablename__ = "chat_messages"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, index=True)
    role = Column(String)
    message = Column(Text)
    timestamp = Column(DateTime, default=datetime.utcnow)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True, index=True)
    action = Column(String, index=True)
    username = Column(String, index=True)
    role = Column(String)
    details = Column(Text)
    timestamp = Column(DateTime, default=datetime.utcnow)
