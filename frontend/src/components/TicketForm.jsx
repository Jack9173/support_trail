import { useState } from 'react';
import api from '../api';

function TicketForm({ onTicketAdded }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('general');
  const [priority, setPriority] = useState('low');
  
  const [isClassifying, setIsClassifying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDescriptionBlur = async () => {
    if (!description.trim()) return;
    
    setIsClassifying(true);
    try {
      // Call Django LLM endpoint directly
      const response = await api.post('/tickets/classify/', { description });
      
      if (response.data) {
        if (response.data.category) setCategory(response.data.category);
        if (response.data.priority) setPriority(response.data.priority);
      }
    } catch (error) {
      console.error("LLM Classification failed:", error);
    } finally {
      setIsClassifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await api.post('/tickets/', { title, description, category, priority });
      
      setTitle('');
      setDescription('');
      setCategory('general');
      setPriority('low');
      
      if (onTicketAdded) onTicketAdded();
    } catch (error) {
      console.error("Error creating ticket:", error);
      alert("Failed to create ticket. Please check your inputs.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card">
      <h2>Submit a Ticket</h2>
      <form onSubmit={handleSubmit}>
        
        <div className="form-group">
          <label>Title (Max 200 chars)</label>
          <input 
            type="text" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
            maxLength={200}
            required 
            placeholder="Brief summary of the issue..."
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea 
            value={description} 
            onChange={(e) => setDescription(e.target.value)} 
            onBlur={handleDescriptionBlur} 
            required 
            placeholder="Describe your problem in detail... (LLM will analyze this when you click away)"
          />
          {isClassifying && (
            <small style={{ color: 'var(--accent-color)', marginTop: '5px', display: 'block' }}>
              ✨ AI is analyzing your description...
            </small>
          )}
        </div>

        <div className="grid-layout" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="billing">Billing</option>
              <option value="technical">Technical</option>
              <option value="account">Account</option>
              <option value="general">General</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        <button type="submit" disabled={isSubmitting || isClassifying}>
          {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
        </button>
      </form>
    </div>
  );
}

export default TicketForm;