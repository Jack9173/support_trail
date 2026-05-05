import React, { useState } from 'react';
import api from '../api';

const ResolutionGenerator = ({ ticketDescription }) => {
    const [draft, setDraft] = useState('');
    const [loading, setLoading] = useState(false);

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const response = await api.post('/tickets/draft-resolution/', {
                description: ticketDescription
            });
            setDraft(response.data.draft);
        } catch (error) {
            console.error("Failed to generate draft", error);
            setDraft("Error connecting to the AI agent. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ backgroundColor: '#2b2b3d', padding: '20px', borderRadius: '12px', marginTop: '20px' }}>
            <h3 style={{ color: '#fff', marginBottom: '15px' }}>Resolution Agent</h3>
            
            {!draft ? (
                <button 
                    onClick={handleGenerate} 
                    disabled={loading}
                    style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#6c5ce7', color: '#fff', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer' }}
                >
                    {loading ? '✨ AI is searching knowledge base...' : '✨ Draft AI Response'}
                </button>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <textarea 
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        rows={6}
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #6c5ce7', backgroundColor: '#1e1e2d', color: '#fff', resize: 'vertical' }}
                    />
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#00b894', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}>
                            Approve & Send to Customer
                        </button>
                        <button onClick={() => setDraft('')} style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#d63031', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}>
                            Discard
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ResolutionGenerator;