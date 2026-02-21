import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Truck, Package, Calculator, ClipboardList, MessageSquare } from 'lucide-react';
import Chat from '../components/Chat';
export default function AdminDashboard({ session }) {
    const [activeTab, setActiveTab] = useState('vehicle');

    // States for Vehicle Calculator
    const [vehicle, setVehicle] = useState({ name: 'Camión Estándar', length: 0, width: 0, height: 0, max_weight_kg: 0 });
    const [vehicleResult, setVehicleResult] = useState(null);

    // States for Inventory
    const [inventory, setInventory] = useState([]);
    const [newProduct, setNewProduct] = useState({ name: '', weight_kg: 0, price_per_kg: 0, volume_m3: 0 });

    // States for Revenue/Costs
    const [transportCost, setTransportCost] = useState(0);

    // States for Orders
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        fetchInventory();
        fetchOrders();
    }, []);

    const fetchInventory = async () => {
        try {
            const res = await axios.get('http://localhost:8000/api/inventory/');
            setInventory(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    const fetchOrders = async () => {
        try {
            const res = await axios.get('http://localhost:8000/api/orders/');
            setOrders(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    const handleCreateVehicle = async () => {
        try {
            const res = await axios.post('http://localhost:8000/api/vehicles/', vehicle);
            setVehicleResult(res.data);
            alert('Vehículo creado y capacidad estimada.');
        } catch (e) {
            console.error(e);
            alert('Error: Asegúrate que el backend esté corriendo.');
        }
    };

    const handleCreateProduct = async () => {
        try {
            await axios.post(`http://localhost:8000/api/inventory/?username=${session.username}&role=Admin`, newProduct);
            setNewProduct({ name: '', weight_kg: 0, price_per_kg: 0, volume_m3: 0 });
            fetchInventory();
        } catch (e) {
            console.error(e);
        }
    };

    // Calculate Revenue
    const totalLoad = inventory.reduce((acc, item) => acc + item.weight_kg, 0);
    const totalValue = inventory.reduce((acc, item) => acc + (item.weight_kg * item.price_per_kg), 0);
    const profit = totalValue - transportCost;

    return (
        <div className="container animate-fade-in">
            <h1 style={{ marginBottom: '2rem' }}>Panel de Administrador</h1>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                <button className={`btn ${activeTab === 'vehicle' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('vehicle')}><Truck size={18} /> Vehículos & Cubicaje</button>
                <button className={`btn ${activeTab === 'inventory' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('inventory')}><Package size={18} /> Inventario (Stock Afuera)</button>
                <button className={`btn ${activeTab === 'revenue' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('revenue')}><Calculator size={18} /> Estimación de Ganancias</button>
                <button className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('orders')}><ClipboardList size={18} /> Historial de Pedidos</button>
                <button className={`btn ${activeTab === 'chat' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('chat')}><MessageSquare size={18} /> Chat de Soporte</button>
            </div>

            <div className="card">
                {activeTab === 'vehicle' && (
                    <div>
                        <h2>Calcular Capacidad de Vehículo</h2>
                        <div className="grid grid-2" style={{ marginTop: '1.5rem' }}>
                            <div className="form-group">
                                <label className="form-label">Nombre del Vehículo</label>
                                <input type="text" className="form-control" value={vehicle.name} onChange={e => setVehicle({ ...vehicle, name: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Largo (metros)</label>
                                <input type="number" step="0.1" className="form-control" value={vehicle.length} onChange={e => setVehicle({ ...vehicle, length: parseFloat(e.target.value) || 0 })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Ancho (metros)</label>
                                <input type="number" step="0.1" className="form-control" value={vehicle.width} onChange={e => setVehicle({ ...vehicle, width: parseFloat(e.target.value) || 0 })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Alto (metros)</label>
                                <input type="number" step="0.1" className="form-control" value={vehicle.height} onChange={e => setVehicle({ ...vehicle, height: parseFloat(e.target.value) || 0 })} />
                            </div>
                        </div>
                        <button className="btn btn-primary" onClick={handleCreateVehicle}>Estimar Capacidad y Registrar</button>

                        {vehicleResult && (
                            <div style={{ marginTop: '2rem', padding: '1rem', background: 'var(--secondary-lighter)', borderRadius: 'var(--radius)' }}>
                                <h3>Resultado:</h3>
                                <p><strong>Volumen:</strong> {(vehicleResult.length * vehicleResult.width * vehicleResult.height).toFixed(2)} m³</p>
                                <p><strong>Peso Máx. Estimado:</strong> {vehicleResult.max_weight_kg.toFixed(2)} KG</p>
                                <p>Las dimensiones han sido guardadas. Los clientes y administradores pueden basarse en esto para el ruteo.</p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'inventory' && (
                    <div className="grid grid-2">
                        <div>
                            <h2>Agregar Stock</h2>
                            <p className="text-muted">Stock actual fuera del vehículo.</p>
                            <div className="form-group mt-1">
                                <label className="form-label">Nombre de Producto</label>
                                <input type="text" className="form-control" value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Cantidad (KG)</label>
                                <input type="number" className="form-control" value={newProduct.weight_kg} onChange={e => setNewProduct({ ...newProduct, weight_kg: parseFloat(e.target.value) || 0 })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Precio Estimado por KG ($)</label>
                                <input type="number" className="form-control" value={newProduct.price_per_kg} onChange={e => setNewProduct({ ...newProduct, price_per_kg: parseFloat(e.target.value) || 0 })} />
                            </div>
                            <button className="btn btn-primary" onClick={handleCreateProduct}>Registrar/Actualizar Stock</button>
                        </div>
                        <div>
                            <h2>Stock Disponible</h2>
                            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {inventory.length === 0 ? <p>No hay inventario.</p> : inventory.map(item => (
                                    <div key={item.id} style={{ padding: '0.75rem', background: 'var(--background)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <strong>{item.name}</strong><br />
                                            <span className="text-muted" style={{ fontSize: '0.85rem' }}>Actualizado: {new Date(item.last_updated).toLocaleString()}</span>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{item.weight_kg} kg</span> <br />
                                            <span className="text-muted" style={{ fontSize: '0.85rem' }}>{(item.weight_kg * 2.20462).toFixed(2)} lbs</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'revenue' && (
                    <div>
                        <h2>Cálculo de Rentabilidad</h2>
                        <div className="grid grid-2" style={{ marginTop: '1.5rem' }}>
                            <div className="form-group">
                                <label className="form-label">Costo Total de Transporte ($)</label>
                                <input type="number" className="form-control" value={transportCost} onChange={e => setTransportCost(parseFloat(e.target.value) || 0)} />
                            </div>
                        </div>

                        <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'var(--primary-dark)', color: 'white', borderRadius: 'var(--radius)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1.1rem' }}>
                                <span>Total Carga (Stock):</span>
                                <strong>{totalLoad.toFixed(2)} kg / {(totalLoad * 2.20462).toFixed(2)} lbs</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1.1rem' }}>
                                <span>Valor Total de la Carga:</span>
                                <strong>${totalValue.toFixed(2)}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1.1rem' }}>
                                <span>Costo de Transporte:</span>
                                <strong>- ${transportCost.toFixed(2)}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '1rem', fontSize: '1.4rem' }}>
                                <span>Ganancia Neta Estimada:</span>
                                <strong style={{ color: profit >= 0 ? 'var(--secondary)' : 'var(--danger)' }}>
                                    ${profit.toFixed(2)}
                                </strong>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'orders' && (
                    <div>
                        <h2>Historial de Compras (Clientes)</h2>
                        <div style={{ marginTop: '1rem' }}>
                            {orders.length === 0 ? <p>No hay pedidos registrados.</p> : (
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ background: 'var(--background)' }}>
                                            <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '2px solid var(--border)' }}>Cliente</th>
                                            <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '2px solid var(--border)' }}>Cantidad (KG)</th>
                                            <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '2px solid var(--border)' }}>Fecha</th>
                                            <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '2px solid var(--border)' }}>Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.map(o => (
                                            <tr key={o.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                                <td style={{ padding: '0.75rem' }}>{o.username}</td>
                                                <td style={{ padding: '0.75rem' }}>{o.quantity_kg} kg</td>
                                                <td style={{ padding: '0.75rem' }}>{new Date(o.order_date).toLocaleString()}</td>
                                                <td style={{ padding: '0.75rem' }}>
                                                    <span style={{ padding: '0.2rem 0.6rem', background: 'var(--secondary-lighter)', color: 'var(--primary-dark)', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                                                        {o.status.toUpperCase()}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'chat' && (
                    <div style={{ marginTop: '1rem' }}>
                        <Chat session={session} />
                    </div>
                )}
            </div>
        </div>
    );
}
