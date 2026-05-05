import { useState, useEffect } from 'react';
import { getTickets, updateTicket } from '../api';
import ResolutionGenerator from './ResolutionGenerator'; // Import added!

function TicketList({ refreshKey }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedTicketId, setExpandedTicketId] = useState(null); // Added state for expanding tickets

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    const fetchTickets = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search) params.search = search;
        if (category) params.category = category;
        if (priority) params.priority = priority;
        if (status) params.status = status;

        const response = await getTickets(params);
        setTickets(response.data); 
      } catch (error) {
        console.error("Failed to fetch tickets", error);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchTickets, 300);
    return () => clearTimeout(timeoutId);
  }, [search, category, priority, status, refreshKey]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateTicket(id, { status: newStatus });
      setTickets(tickets.map(t => t.id === id ? { ...t, status: newStatus } : t));
    } catch (error) {
      alert("Could not update status.");
    }
  };

  return (
    <div className="card">
      <h2>Support Queue</h2>
      
      <div className="grid-layout" style={{ gap: '10px', marginBottom: '20px' }}>
        <input 
          type="text" placeholder="Search tickets..." value={search} onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          <option value="billing">Billing</option>
          <option value="technical">Technical</option>
          <option value="account">Account</option>
          <option value="general">General</option>
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading tickets...</p>
      ) : tickets.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)' }}>No tickets found.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {tickets.map(ticket => (
            <div key={ticket.id} style={{ 
              padding: '15px', 
              background: 'var(--bg-base)', 
              borderRadius: '8px', 
              border: ticket.is_escalated ? '2px solid #ff4757' : 'none',
              boxShadow: ticket.is_escalated ? '0 0 15px rgba(255, 71, 87, 0.3)' : 'var(--shadow-inset)' 
            }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ margin: '0 0 10px 0', color: 'var(--accent-color)', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  {ticket.title}
                  {ticket.is_escalated && (
                      <span style={{ backgroundColor: '#ff4757', color: '#fff', fontSize: '11px', padding: '4px 8px', borderRadius: '12px', fontWeight: 'bold' }}>
                          🚨 CHURN RISK DETECTED
                      </span>
                  )}
                </h3>
              </div>
              
              <p style={{ margin: '0 0 15px 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {/* Show full description if expanded, otherwise truncate */}
                {expandedTicketId === ticket.id ? ticket.description : (ticket.description.length > 100 ? ticket.description.substring(0, 100) + '...' : ticket.description)}
              </p>
              
              <div className="grid-layout" style={{ gap: '10px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', padding: '6px', background: 'var(--bg-surface)', borderRadius: '4px', textAlign: 'center' }}>
                  Cat: <strong style={{color: 'white'}}>{ticket.category}</strong>
                </span>
                <span style={{ fontSize: '0.85rem', padding: '6px', background: 'var(--bg-surface)', borderRadius: '4px', textAlign: 'center' }}>
                  Pri: <strong style={{color: ticket.priority === 'critical' ? '#ff4757' : 'white'}}>{ticket.priority}</strong>
                </span>
                
                <select 
                  value={ticket.status} 
                  onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                  style={{ padding: '6px', fontSize: '0.85rem', height: 'auto' }}
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>

                <button 
                  onClick={() => setExpandedTicketId(expandedTicketId === ticket.id ? null : ticket.id)}
                  style={{ padding: '6px', fontSize: '0.85rem' }}
                >
                  {expandedTicketId === ticket.id ? 'Close' : 'AI Action'}
                </button>
              </div>

              {/* THIS IS NEW: Render the AI Resolution tool if expanded */}
              {expandedTicketId === ticket.id && (
                  <ResolutionGenerator ticketDescription={ticket.description} />
              )}

            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TicketList;