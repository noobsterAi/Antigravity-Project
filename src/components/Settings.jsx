import React, { useState } from 'react';
import { 
  Key, 
  Share2, 
  HelpCircle, 
  Check, 
  DollarSign, 
  Eye, 
  EyeOff 
} from 'lucide-react';

export default function Settings({ apiKey, onSaveApiKey, showToast }) {
  const [localKey, setLocalKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);

  // Simulated integration toggles (stored in component state for interactive prototyping)
  const [integrations, setIntegrations] = useState({
    twitter: true,
    linkedin: false,
    wordpress: false,
    medium: false
  });

  const handleToggle = (key) => {
    setIntegrations(prev => {
      const updated = { ...prev, [key]: !prev[key] };
      showToast(`${key.charAt(0).toUpperCase() + key.slice(1)} connection ${updated[key] ? 'enabled' : 'disabled'}.`, 'success');
      return updated;
    });
  };

  const handleSaveKey = () => {
    onSaveApiKey(localKey);
    showToast(localKey.trim() ? 'API Key saved successfully!' : 'API Key removed. Switched to Mock mode.', 'success');
  };

  return (
    <div className="settings-grid">
      {/* Left Column: API & Connections */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Gemini API Key Box */}
        <div className="glass-card">
          <h3 className="settings-section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Key size={18} style={{ color: 'var(--accent-cyan)' }} /> Gemini API Credentials
          </h3>
          
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Enter your Gemini API key to activate real AI generation. If empty, the app runs in <strong>Demo Mode</strong> utilizing high-quality local content blueprints.
          </p>

          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label">Google Gemini API Key</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <input 
                  type={showKey ? "text" : "password"} 
                  className="form-input" 
                  placeholder="AIzaSy..." 
                  value={localKey}
                  onChange={(e) => setLocalKey(e.target.value)}
                  style={{ paddingRight: '2.5rem' }}
                />
                <button 
                  type="button" 
                  onClick={() => setShowKey(!showKey)}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer'
                  }}
                >
                  {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <button 
                onClick={handleSaveKey}
                className="btn" 
                style={{ width: 'auto', padding: '0 1.25rem' }}
              >
                Save
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Status:</span>
            {apiKey.trim() ? (
              <span className="logo-tag" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-green)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                ● Active (Gemini 2.5 Flash)
              </span>
            ) : (
              <span className="logo-tag" style={{ background: 'rgba(79, 172, 254, 0.1)', color: 'var(--accent-blue)', border: '1px solid rgba(79, 172, 254, 0.2)' }}>
                ● Demo Mode (Local Templates)
              </span>
            )}
          </div>
        </div>

        {/* Channels Integrations */}
        <div className="glass-card">
          <h3 className="settings-section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Share2 size={18} style={{ color: 'var(--accent-cyan)' }} /> Publishing Integrations
          </h3>
          
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Toggle connected accounts to automate direct publishing once schedule timers trigger.
          </p>

          <div className="toggle-switch-group">
            <div className="toggle-switch-info">
              <span className="toggle-switch-label">Twitter / X Integration</span>
              <span className="toggle-switch-desc">Publish generated threads directly to Twitter account.</span>
            </div>
            <label className="switch">
              <input 
                type="checkbox" 
                checked={integrations.twitter}
                onChange={() => handleToggle('twitter')}
              />
              <span className="slider"></span>
            </label>
          </div>

          <div className="toggle-switch-group">
            <div className="toggle-switch-info">
              <span className="toggle-switch-label">LinkedIn API Connect</span>
              <span className="toggle-switch-desc">Sync posts to personal or business LinkedIn profiles.</span>
            </div>
            <label className="switch">
              <input 
                type="checkbox" 
                checked={integrations.linkedin}
                onChange={() => handleToggle('linkedin')}
              />
              <span className="slider"></span>
            </label>
          </div>

          <div className="toggle-switch-group">
            <div className="toggle-switch-info">
              <span className="toggle-switch-label">WordPress Engine Sync</span>
              <span className="toggle-switch-desc">Automatically upload drafts directly to your blog database.</span>
            </div>
            <label className="switch">
              <input 
                type="checkbox" 
                checked={integrations.wordpress}
                onChange={() => handleToggle('wordpress')}
              />
              <span className="slider"></span>
            </label>
          </div>

          <div className="toggle-switch-group">
            <div className="toggle-switch-info">
              <span className="toggle-switch-label">Medium Integration</span>
              <span className="toggle-switch-desc">Upload generated content as Medium drafts.</span>
            </div>
            <label className="switch">
              <input 
                type="checkbox" 
                checked={integrations.medium}
                onChange={() => handleToggle('medium')}
              />
              <span className="slider"></span>
            </label>
          </div>
        </div>
      </div>

      {/* Right Column: Monetization Playbook & Advice */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
        <h3 className="settings-section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <DollarSign size={18} style={{ color: 'var(--accent-green)' }} /> Monetization Playbook
        </h3>
        
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
          Here are 3 ways to deploy this micro-SaaS scheduler tool to start generating digital revenue:
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}>
          {/* Method 1 */}
          <div style={{
            padding: '1rem',
            background: 'rgba(0, 0, 0, 0.15)',
            border: '1px solid var(--border-color)',
            borderRadius: '0.5rem',
            position: 'relative'
          }}>
            <span className="logo-tag" style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', color: 'var(--accent-green)', background: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
              High Margin
            </span>
            <h4 style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              1. Sell SEO-Optimized Copywriting Services
            </h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Freelance on Upwork or Fiverr as an SEO content writer. Use this dashboard to analyze niche keywords, generate outlines via Gemini, score them to 95+ SEO health, and deliver professional drafts in minutes.
            </p>
          </div>

          {/* Method 2 */}
          <div style={{
            padding: '1rem',
            background: 'rgba(0, 0, 0, 0.15)',
            border: '1px solid var(--border-color)',
            borderRadius: '0.5rem',
            position: 'relative'
          }}>
            <span className="logo-tag" style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', color: 'var(--accent-cyan)', background: 'rgba(0, 242, 254, 0.1)', borderColor: 'rgba(0, 242, 254, 0.2)' }}>
              Passive Income
            </span>
            <h4 style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              2. Launch a Niche Blog Portfolio
            </h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Install WordPress on a cheap host, connect it to your dashboard scheduler, and schedule 2 articles per day. Monetize the traffic via Google AdSense and Amazon Associates. Sell (flip) the sites on Flippa when traffic grows.
            </p>
          </div>

          {/* Method 3 */}
          <div style={{
            padding: '1rem',
            background: 'rgba(0, 0, 0, 0.15)',
            border: '1px solid var(--border-color)',
            borderRadius: '0.5rem',
            position: 'relative'
          }}>
            <span className="logo-tag" style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', color: 'var(--accent-purple)', background: 'rgba(127, 0, 255, 0.1)', borderColor: 'rgba(127, 0, 255, 0.2)' }}>
              SaaS SaaS SaaS
            </span>
            <h4 style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              3. Deploy as a Paid Web App
            </h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Hook up a subscription engine (like Stripe, Lemon Squeezy, or Paddle) to this React layout, set up user authentication, and charge users $19/mo for access to the creator and planner.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
