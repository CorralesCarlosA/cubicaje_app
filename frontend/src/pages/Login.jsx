import React, { useState } from 'react';
import { UserCircle, ShieldAlert } from 'lucide-react';

export default function Login({ onLogin }) {
    const [username, setUsername] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (role) => {
        if (!username.trim()) {
            setError('Por favor ingresa tu nombre primero.');
            return;
        }

        // Log the action to backend (optimistic login)
        fetch('http://localhost:8000/api/audit_logs/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'LOGIN',
                username: username.trim(),
                role: role,
                details: `Usuario ${username.trim()} inició sesión como ${role}`
            })
        }).catch(console.error); // Ignore error if backend isn't ready yet for this simple portfolio

        onLogin({ username: username.trim(), role });
    };

    return (
        <div className="container" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card animate-fade-in" style={{ maxWidth: '450px', width: '100%', textAlign: 'center' }}>
                <h1 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    <ShieldAlert size={32} color="var(--primary)" /> Cubicaje App
                </h1>
                <p className="text-muted" style={{ marginBottom: '2rem' }}>
                    Bienvenido al sistema de cubicaje y pedidos. Por favor, ingresa tu nombre y selecciona un rol para continuar.
                </p>

                {error && (
                    <div style={{ padding: '0.75rem', background: 'var(--danger)', color: 'white', borderRadius: 'var(--radius)', marginBottom: '1rem' }}>
                        {error}
                    </div>
                )}

                <div className="form-group" style={{ textAlign: 'left' }}>
                    <label className="form-label">Tu Nombre</label>
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Ej. Juan Pérez"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit('Client')}
                    />
                </div>

                <div className="grid grid-2" style={{ marginTop: '2rem', gap: '1rem' }}>
                    <button className="btn btn-outline" onClick={() => handleSubmit('Admin')}>
                        <UserCircle size={20} />
                        Soy Administrador
                    </button>
                    <button className="btn btn-primary" onClick={() => handleSubmit('Client')}>
                        <UserCircle size={20} />
                        Soy Cliente
                    </button>
                </div>
            </div>
        </div>
    );
}
