from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from typing import List
from . import models, schemas, database
from datetime import datetime

router = APIRouter()

# --- Vehicles ---
@router.get("/vehicles/", response_model=List[schemas.Vehicle])
def read_vehicles(db: Session = Depends(database.get_db)):
    return db.query(models.Vehicle).all()

@router.post("/vehicles/", response_model=schemas.Vehicle)
def create_vehicle(vehicle: schemas.VehicleCreate, db: Session = Depends(database.get_db)):
    # Calculate volume based on dimensions if user didn't give max weight or we want an estimate
    volume = vehicle.length * vehicle.width * vehicle.height
    # Example estimation: 1 cubic meter allows roughly 300kg depending on material (placeholder logic)
    if vehicle.max_weight_kg <= 0:
        vehicle.max_weight_kg = volume * 300.0
        
    db_vehicle = models.Vehicle(**vehicle.model_dump())
    db.add(db_vehicle)
    db.commit()
    db.refresh(db_vehicle)
    return db_vehicle

# --- Inventory ---
@router.get("/inventory/", response_model=List[schemas.InventoryProduct])
def read_inventory(db: Session = Depends(database.get_db)):
    return db.query(models.InventoryProduct).all()

@router.post("/inventory/", response_model=schemas.InventoryProduct)
def create_inventory(product: schemas.InventoryProductCreate, username: str, role: str, db: Session = Depends(database.get_db)):
    db_inventory = models.InventoryProduct(**product.model_dump())
    db.add(db_inventory)
    
    # Audit log
    audit = models.AuditLog(
        action="CREATE_INVENTORY",
        username=username,
        role=role,
        details=f"Created product {product.name} with {product.weight_kg}kg"
    )
    db.add(audit)
    
    db.commit()
    db.refresh(db_inventory)
    return db_inventory

@router.put("/inventory/{product_id}", response_model=schemas.InventoryProduct)
def update_inventory(product_id: int, product: schemas.InventoryProductCreate, username: str, role: str, db: Session = Depends(database.get_db)):
    db_inventory = db.query(models.InventoryProduct).filter(models.InventoryProduct.id == product_id).first()
    if not db_inventory:
        raise HTTPException(status_code=404, detail="Product not found")
        
    for key, value in product.model_dump().items():
        setattr(db_inventory, key, value)
    db_inventory.last_updated = datetime.utcnow()
    
    # Audit log
    audit = models.AuditLog(
        action="UPDATE_INVNENTORY",
        username=username,
        role=role,
        details=f"Updated product {product.name} to {product.weight_kg}kg"
    )
    db.add(audit)
    
    db.commit()
    db.refresh(db_inventory)
    return db_inventory

# --- Orders ---
@router.post("/orders/", response_model=schemas.Order)
def create_order(order: schemas.OrderCreate, role: str, db: Session = Depends(database.get_db)):
    product = db.query(models.InventoryProduct).filter(models.InventoryProduct.id == order.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if product.weight_kg < order.quantity_kg:
        raise HTTPException(status_code=400, detail="Not enough stock")
        
    # Deduct stock
    product.weight_kg -= order.quantity_kg
    product.last_updated = datetime.utcnow()
    
    db_order = models.Order(**order.model_dump())
    db.add(db_order)
    
    # Audit log
    audit = models.AuditLog(
        action="CREATE_ORDER",
        username=order.username,
        role=role,
        details=f"Ordered {order.quantity_kg}kg of product {product.name}"
    )
    db.add(audit)
    
    db.commit()
    db.refresh(db_order)
    return db_order

@router.get("/orders/", response_model=List[schemas.Order])
def read_orders(db: Session = Depends(database.get_db)):
    return db.query(models.Order).all()

# --- Audit Logs ---
@router.get("/audit_logs/", response_model=List[schemas.AuditLog])
def read_audit_logs(db: Session = Depends(database.get_db)):
    return db.query(models.AuditLog).order_by(models.AuditLog.timestamp.desc()).all()

# --- Chat Messages ---
@router.get("/chat_messages/", response_model=List[schemas.ChatMessage])
def read_chat_messages(db: Session = Depends(database.get_db)):
    return db.query(models.ChatMessage).order_by(models.ChatMessage.timestamp.asc()).all()

@router.post("/chat_messages/", response_model=schemas.ChatMessage)
def create_chat_message(message: schemas.ChatMessageCreate, db: Session = Depends(database.get_db)):
    db_msg = models.ChatMessage(**message.model_dump())
    db.add(db_msg)
    db.commit()
    db.refresh(db_msg)
    return db_msg

# --- WebSockets for Live Chat ---
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()

@router.websocket("/ws/chat")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # In a real app we might decode JSON and save to DB here as well
            await manager.broadcast(data)
    except WebSocketDisconnect:
        manager.disconnect(websocket)
