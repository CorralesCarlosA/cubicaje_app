import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, MessageSquare } from 'lucide-react';

export default function Chat({ session }) {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const wsRef = useRef(null);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        fetchHistory();
        connectWebSocket();

        return () => {
            if (wsRef.current) {
                wsRef.current.close();
            }
        };
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchHistory = async () => {
        try {
            const res = await axios.get('http://localhost:8000/api/chat_messages/');
            setMessages(res.data);
        } catch (e) {
            console.error('Failed to fetch chat history', e);
        }
    };

    const connectWebSocket = () => {
        const ws = new WebSocket('ws://localhost:8000/api/ws/chat');
        ws.onopen = () => console.log('Chat WS Connected');
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            setMessages(prev => {
                // Prevent duplicate if we just sent it (though simple array append works if we don't append locally on send)
                if (prev.find(m => m.id === data.id && data.id !== undefined)) return prev;
                return [...prev, data];
            });
        };
        ws.onerror = (e) => console.error('Chat WS Error', e);
        wsRef.current = ws;
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const msgData = {
            username: session.username,
            role: session.role,
            message: newMessage
        };

        try {
            // Save to DB
            const res = await axios.post('http://localhost:8000/api/chat_messages/', msgData);
            
            // Broadcast via WS
            if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify(res.data));
            } else {
                // Fallback append if offline
                setMessages(prev => [...prev, res.data]);
            }

            setNewMessage('');
        } catch (e) {
            console.error('Failed to send message', e);
        }
    };

    return (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '400px' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                <MessageSquare size={20} /> Chat {session.role === 'Admin' ? 'Global' : 'con Administrador'}
            </h2>
            
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem', paddingRight: '0.5rem' }}>
                {messages.length === 0 ? <p className="text-muted text-center mt-2">No hay mensajes. ¡Escribe el primero!</p> : null}
                
                {messages.map((msg, index) => {
                    const isMine = msg.username === session.username && msg.role === session.role;
                    return (
                        <div key={msg.id || index} style={{
                            alignSelf: isMine ? 'flex-end' : 'flex-start',
                            maxWidth: '80%',
                            background: isMine ? 'var(--primary)' : 'var(--background)',
                            color: isMine ? 'white' : 'inherit',
                            padding: '0.5rem 0.75rem',
                            borderRadius: '12px',
                            borderBottomRightRadius: isMine ? '2px' : '12px',
                            borderBottomLeftRadius: isMine ? '12px' : '2px',
                        }}>
                            {!isMine && <div style={{ fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '0.2rem', color: 'var(--primary-dark)' }}>
                                {msg.username} ({msg.role})
                            </div>}
                            <div>{msg.message}</div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                    type="text" 
                    className="form-control" 
                    style={{ flex: 1 }}
                    placeholder="Escribe un mensaje..." 
                    value={newMessage} 
                    onChange={e => setNewMessage(e.target.value)} 
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                    <Send size={18} />
                </button>
            </form>
        </div>
    );
}
