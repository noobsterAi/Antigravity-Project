import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Sparkles, 
  Calendar as CalendarIcon, 
  Settings as SettingsIcon,
  CheckCircle,
  AlertTriangle,
  Lightbulb
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import Creator from './components/Creator';
import Calendar from './components/Calendar';
import Settings from './components/Settings';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Stored state settings
  const [apiKey, setApiKey] = useState(() => {
    return localStorage.getItem('antigravity_gemini_key') || '';
  });
  
  const [posts, setPosts] = useState(() => {
    const local = localStorage.getItem('antigravity_seo_posts');
    return local ? JSON.parse(local) : [];
  });

  // Global Alert Toast state
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Sync state changes with localStorage
  useEffect(() => {
    localStorage.setItem('antigravity_seo_posts', JSON.stringify(posts));
  }, [posts]);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    // Hide toast after 3 seconds
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  const handleSaveApiKey = (newKey) => {
    setApiKey(newKey);
    localStorage.setItem('antigravity_gemini_key', newKey);
  };

  const handleAddPost = (newPost) => {
    setPosts(prev => [newPost, ...prev]);
    setActiveTab('calendar'); // Jump to calendar to inspect scheduling
  };

  const handleDeletePost = (id) => {
    setPosts(prev => prev.filter(p => p.id !== id));
  };

  // Derive scheduled queue
  const scheduledQueue = posts.filter(p => p.status === 'scheduled');

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            posts={posts} 
            scheduledQueue={scheduledQueue} 
            onViewTab={setActiveTab}
          />
        );
      case 'creator':
        return (
          <Creator 
            apiKey={apiKey} 
            onAddPost={handleAddPost} 
            showToast={showToast}
          />
        );
      case 'calendar':
        return (
          <Calendar 
            scheduledQueue={scheduledQueue} 
            onDeletePost={handleDeletePost} 
            showToast={showToast}
          />
        );
      case 'settings':
        return (
          <Settings 
            apiKey={apiKey} 
            onSaveApiKey={handleSaveApiKey} 
            showToast={showToast}
          />
        );
      default:
        return <Dashboard posts={posts} scheduledQueue={scheduledQueue} onViewTab={setActiveTab} />;
    }
  };

  return (
    <div className="app-container">
      {/* Header Bar */}
      <header className="app-header">
        <div className="logo-container">
          <div className="logo-icon">AG</div>
          <div>
            <span className="logo-text">Antigravity SEO</span>
            <span className="logo-tag" style={{ marginLeft: '0.5rem' }}>SaaS MVP</span>
          </div>
        </div>

        {/* Navigation Tabs Menu */}
        <nav className="nav-menu">
          <button 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <BarChart3 size={16} />
            Dashboard
          </button>
          <button 
            className={`nav-item ${activeTab === 'creator' ? 'active' : ''}`}
            onClick={() => setActiveTab('creator')}
          >
            <Sparkles size={16} />
            AI Creator
          </button>
          <button 
            className={`nav-item ${activeTab === 'calendar' ? 'active' : ''}`}
            onClick={() => setActiveTab('calendar')}
          >
            <CalendarIcon size={16} />
            Planner
          </button>
          <button 
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <SettingsIcon size={16} />
            Settings
          </button>
        </nav>

        {/* Header Meta Status Badges */}
        <div className="header-meta">
          {apiKey.trim() ? (
            <div className="api-badge active">
              <CheckCircle size={12} />
              Gemini Connected
            </div>
          ) : (
            <div className="api-badge" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('settings')}>
              <AlertTriangle size={12} style={{ color: 'var(--accent-orange)' }} />
              Demo Mode
            </div>
          )}
        </div>
      </header>

      {/* Main View Area */}
      <main className="main-content">
        {renderActiveView()}
      </main>

      {/* Footer Info */}
      <footer style={{
        textAlign: 'center',
        padding: '2rem 0 1.5rem',
        borderTop: '1px solid var(--border-color)',
        fontSize: '0.75rem',
        color: 'var(--text-muted)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <span>© 2026 Antigravity SEO Scheduler. Build wealth through content.</span>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <Lightbulb size={12} style={{ color: 'var(--accent-cyan)' }} />
          <span>Tip: Complete all SEO checks to maximize organic impressions.</span>
        </div>
      </footer>

      {/* Global Alert Toast */}
      <div className={`alert-toast ${toast.show ? 'show' : ''} ${toast.type === 'error' ? 'error' : 'success'}`}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {toast.type === 'success' ? (
            <CheckCircle size={16} style={{ color: 'var(--accent-green)' }} />
          ) : (
            <AlertTriangle size={16} style={{ color: 'var(--accent-red)' }} />
          )}
          <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{toast.message}</span>
        </div>
      </div>
    </div>
  );
}
