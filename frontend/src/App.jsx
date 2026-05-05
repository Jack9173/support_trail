import { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import './index.css';

// Import all components
import Login from './components/login';
import TicketForm from './components/TicketForm';
import TicketList from './components/TicketList';
import StatsDashboard from './components/StatsDashboard';
import AdminDataChat from './components/AdminDataChat';
import UpgradePro from './components/UpgradePro';

// --- Security Wrapper ---
// This checks if the user has a token. If not, they get kicked to the login page.
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('access_token');
  return token ? children : <Navigate to="/login" replace />;
};

// --- Main Dashboard Layout ---
function Dashboard() {
  const [refreshKey, setRefreshKey] = useState(0);
  const navigate = useNavigate();
  
  // Triggers a re-fetch of the ticket list when a new ticket is submitted
  const triggerRefresh = () => setRefreshKey(old => old + 1);

  // Secure logout protocol
  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    navigate('/login');
  };

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0 }}>Intelligent Support Platform</h1>
        <button 
          onClick={handleLogout} 
          style={{ width: 'auto', padding: '10px 20px', backgroundColor: '#ff4757', boxShadow: '0 6px 0 #c0392b' }}
        >
          Logout
        </button>
      </header>
      
      <main className="grid-layout">
        {/* Left Column: Input and Analytics */}
        <section className="left-column" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <TicketForm onTicketAdded={triggerRefresh} />
          <StatsDashboard refreshKey={refreshKey} />
          <AdminDataChat />
        </section>

        {/* Right Column: Upgrades and Support Queue */}
        <section className="right-column" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <UpgradePro />
          <TicketList refreshKey={refreshKey} />
        </section>
      </main>
    </div>
  );
}

// --- App Router ---
function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
}

export default App;