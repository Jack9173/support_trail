import React, { useState } from 'react';
import api from '../api';

const AdminDataChat = () => {
    const [query, setQuery] = useState('');
    const [chatHistory, setChatHistory] = useState([
        { sender: 'ai', text: 'Hello Admin! Ask me anything about our support ticket data. For example: "How many critical tickets do we have?"' }
    ]);
    const [loading, setLoading] = useState(false);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;

        // Add user question to the chat window
        const newHistory = [...chatHistory, { sender: 'user', text: query }];
        setChatHistory(newHistory);
        setQuery('');
        setLoading(true);

        try {
            const response = await api.post('/tickets/data-chat/', { query: query });
            // Add AI response to the chat window
            setChatHistory([...newHistory, { sender: 'ai', text: response.data.answer }]);
        } catch (error) {
            setChatHistory([...newHistory, { sender: 'ai', text: 'Connection error. Check backend logs.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ backgroundColor: '#1e1e2d', padding: '20px', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)', height: '400px', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ color: '#fff', margin: '0 0 15px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                📊 Chat with your Data
            </h3>
            
            {/* Chat History Window */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '15px', paddingRight: '5px' }}>
                {chatHistory.map((msg, index) => (
                    <div key={index} style={{
                        alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                        backgroundColor: msg.sender === 'user' ? '#6c5ce7' : '#2b2b3d',
                        color: '#fff',
                        padding: '10px 14px',
                        borderRadius: msg.sender === 'user' ? '12px 12px 0 12px' : '12px 12px 12px 0',
                        maxWidth: '80%',
                        fontSize: '14px',
                        lineHeight: '1.4'
                    }}>
                        {msg.text}
                    </div>
                ))}
                {loading && (
                    <div style={{ alignSelf: 'flex-start', backgroundColor: '#2b2b3d', color: '#a0a0b0', padding: '10px 14px', borderRadius: '12px 12px 12px 0', fontSize: '14px', fontStyle: 'italic' }}>
                        Agent is writing SQL and checking database...
                    </div>
                )}
            </div>

            {/* Input Box */}
            <form onSubmit={handleSend} style={{ display: 'flex', gap: '10px' }}>
                <input 
                    type="text" 
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="E.g., Which category has the most open tickets?"
                    style={{ flex: 1, padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: '#2b2b3d', color: '#fff' }}
                    disabled={loading}
                />
                <button 
                    type="submit" 
                    disabled={loading}
                    style={{ padding: '0 20px', borderRadius: '8px', border: 'none', backgroundColor: '#00b894', color: '#fff', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer' }}
                >
                    Ask
                </button>
            </form>
        </div>
    );
};

export default AdminDataChat;