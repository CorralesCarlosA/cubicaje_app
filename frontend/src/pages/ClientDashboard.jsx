import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingCart } from 'lucide-react';
import Chat from '../components/Chat';

export default function ClientDashboard({ session }) {
    const [inventory, setInventory] = useState([]);
    const [orders, setOrders] = useState([]);
    const [orderForm, setOrderForm] = useState({ product_id: '', quantity_kg: 0 });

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
            // Filter for this client only
            const clientOrders = res.data.filter(o => o.username === session.username);
            setOrders(clientOrders);
        } catch (e) {
            console.error(e);
        }
    };

    const handleCreateOrder = async (e) => {
        e.preventDefault();
        if (!orderForm.product_id || orderForm.quantity_kg <= 0) {
            alert('Seleccione un producto y una cantidad válida.');
            return;
        }

        try {
            await axios.post(`http://localhost:8000/api/orders/?role=${session.role}`, {
                username: session.username,
                product_id: parseInt(orderForm.product_id),
                quantity_kg: parseFloat(orderForm.quantity_kg)
            });
            alert('Pedido realizado con éxito.');
            setOrderForm({ product_id: '', quantity_kg: 0 });
            fetchInventory();
            fetchOrders();
        } catch (e) {
            console.error(e);
            alert('Error realizando el pedido. Verifique el stock disponible.');
        }
    };

    return (
        <div className="container animate-fade-in">
            <h1 style={{ marginBottom: '1rem' }}>Portal de Cliente - {session.username}</h1>
            <p className="text-muted" style={{ marginBottom: '2rem' }}>
                Aquí puedes realizar pedidos y comunicarte con el administrador.
            </p>

            <div className="grid grid-2">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Order Form */}
                    <div className="card">
                        <h2>Realizar Pedido</h2>
                        <form onSubmit={handleCreateOrder} style={{ marginTop: '1.5rem' }}>
                            <div className="form-group">
                                <label className="form-label">Seleccionar Producto</label>
                                <select
                                    className="form-control"
                                    value={orderForm.product_id}
                                    onChange={e => setOrderForm({ ...orderForm, product_id: e.target.value })}
                                >
                                    <option value="">-- Seleccionar --</option>
                                    {inventory.filter(i => i.weight_kg > 0).map(item => (
                                        <option key={item.id} value={item.id}>
                                            {item.name} (${item.price_per_kg}/kg) - Disp: {item.weight_kg}kg
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Cantidad a Comprar (KG)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    className="form-control"
                                    value={orderForm.quantity_kg}
                                    onChange={e => setOrderForm({ ...orderForm, quantity_kg: parseFloat(e.target.value) || 0 })}
                                />
                            </div>
                            <button type="submit" className="btn btn-primary">
                                <ShoppingCart size={18} /> Confirmar Pedido
                            </button>
                        </form>
                    </div>

                    {/* Order History */}
                    <div className="card">
                        <h2>Mis Compras Anteriores</h2>
                        <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {orders.length === 0 ? <p className="text-muted">No has realizado compras.</p> : orders.map(order => {
                                const product = inventory.find(i => i.id === order.product_id);
                                const productName = product ? product.name : `Product #${order.product_id}`;
                                return (
                                    <div key={order.id} style={{ padding: '0.75rem', border: '1px solid var(--border)', borderRadius: 'var(--radius)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <strong>{productName}</strong><br />
                                            <span className="text-muted" style={{ fontSize: '0.85rem' }}>{new Date(order.order_date).toLocaleString()}</span>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <strong style={{ color: 'var(--primary)' }}>{order.quantity_kg} kg</strong><br />
                                            <span className="text-muted" style={{ fontSize: '0.85rem' }}>{order.status}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Chat UI */}
                <div>
                    <Chat session={session} />
                </div>
            </div>
        </div>
    );
}
