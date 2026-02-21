import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Shield } from 'lucide-react';
import axios from 'axios';

export default function GlobalAuditLog({ session }) {
    const [logs, setLogs] = useState([]);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetchLogs();
            const interval = setInterval(fetchLogs, 5000); // Polling for demo purposes
            return () => clearInterval(interval);
        }
    }, [isOpen]);

    const fetchLogs = async () => {
        try {
            const res = await axios.get('http://localhost:8000/api/audit_logs/');
            setLogs(res.data);
        } catch (error) {
            console.error('Error fetching audit logs:', error);
        }
    };

    if (!session) return null; // Only show when logged in

    return (
        <>
            {/* Toggle Button */}
            <button
                style={{
                    position: 'fixed',
                    bottom: '20px',
                    right: '20px',
                    zIndex: 100,
                    borderRadius: '50px',
                    padding: '0.75rem 1.5rem',
                    boxShadow: 'var(--shadow-lg)'
                }}
                className="btn btn-primary"
                onClick={() => setIsOpen(!isOpen)}
            >
                <Shield size={20} />
                {isOpen ? 'Cerrar Auditoría' : 'Ver Auditoría Global'}
            </button>

            {/* Drawer */}
            <div style={{
                position: 'fixed',
                top: 0,
                right: isOpen ? 0 : '-400px',
                width: '400px',
                height: '100vh',
                background: 'var(--surface)',
                boxShadow: '-4px 0 15px rgba(0,0,0,0.1)',
                transition: 'right 0.3s ease',
                zIndex: 99,
                padding: '1.5rem',
                overflowY: 'auto',
                borderLeft: '1px solid var(--border)'
            }}>
                <h3 style={{ marginTop: '3rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                    Registro de Auditoría
                </h3>

                {logs.length === 0 ? (
                    <p className="text-muted">No hay registros todavía.</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {logs.map((log) => (
                            <div key={log.id} style={{
                                padding: '1rem',
                                background: 'var(--background)',
                                borderRadius: 'var(--radius)',
                                borderLeft: `4px solid ${log.role === 'Admin' ? 'var(--primary)' : 'var(--secondary-dark)'}`
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                                    <strong>{log.username} ({log.role})</strong>
                                    <span className="text-muted">{format(new Date(log.timestamp), 'HH:mm:ss')}</span>
                                </div>
                                <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 500 }}>
                                    {log.action}
                                </div>
                                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                    {log.details}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
