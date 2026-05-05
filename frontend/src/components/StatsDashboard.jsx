import { useState, useEffect } from 'react';
import api from '../api';

function StatsDashboard({ refreshKey }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch all tickets and crunch the numbers dynamically on the frontend!
        const response = await api.get('/tickets/');
        const tickets = response.data;
        
        const openTickets = tickets.filter(t => t.status === 'open' || t.status === 'in_progress').length;
        
        // Calculate dynamic breakdowns
        const priority_breakdown = tickets.reduce((acc, t) => {
            acc[t.priority] = (acc[t.priority] || 0) + 1;
            return acc;
        }, {});

        const category_breakdown = tickets.reduce((acc, t) => {
            acc[t.category] = (acc[t.category] || 0) + 1;
            return acc;
        }, {});

        setStats({
            total_tickets: tickets.length,
            open_tickets: openTickets,
            avg_tickets_per_day: tickets.length > 0 ? (tickets.length / 7).toFixed(1) : 0, // Mock 7-day average
            priority_breakdown,
            category_breakdown
        });
      } catch (error) {
        console.error("Failed to calculate stats", error);
      }
    };
    fetchStats();
  }, [refreshKey]);

  if (!stats) return <p style={{ color: 'var(--text-secondary)' }}>Loading stats...</p>;

  return (
    <div className="card" style={{ marginTop: '2rem' }}>
      <h2>Dashboard Stats</h2>
      <div className="grid-layout" style={{ gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ background: 'var(--bg-base)', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ margin: 0, color: 'var(--text-secondary)' }}>Total Tickets</h3>
          <p style={{ fontSize: '2rem', margin: '10px 0 0 0', color: 'var(--accent-color)', fontWeight: 'bold' }}>{stats.total_tickets}</p>
        </div>
        <div style={{ background: 'var(--bg-base)', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ margin: 0, color: 'var(--text-secondary)' }}>Open Tickets</h3>
          <p style={{ fontSize: '2rem', margin: '10px 0 0 0', color: '#ff6b6b', fontWeight: 'bold' }}>{stats.open_tickets}</p>
        </div>
      </div>

      <p style={{ color: 'var(--text-secondary)' }}>Avg Tickets/Day: <strong style={{ color: 'white' }}>{stats.avg_tickets_per_day}</strong></p>

      <div className="grid-layout">
        <div>
          <h4 style={{ color: 'var(--accent-color)' }}>Priority</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, color: 'var(--text-secondary)' }}>
            {Object.entries(stats.priority_breakdown || {}).map(([key, val]) => (
              <li key={key} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span style={{ textTransform: 'capitalize' }}>{key}</span> <strong style={{color: 'white'}}>{val}</strong>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 style={{ color: 'var(--accent-color)' }}>Category</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, color: 'var(--text-secondary)' }}>
            {Object.entries(stats.category_breakdown || {}).map(([key, val]) => (
              <li key={key} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span style={{ textTransform: 'capitalize' }}>{key}</span> <strong style={{color: 'white'}}>{val}</strong>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default StatsDashboard;