import React, { useState } from 'react';
import { Sparkles, Key, Check, ShieldCheck, Activity, Users } from 'lucide-react';

export default function Header({ apiKey, setApiKey, candidateCount = 0 }) {
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey || '');

  const handleSaveKey = () => {
    setApiKey(tempKey.trim());
    setShowKeyModal(false);
  };

  return (
    <header style={{
      borderBottom: '1px solid var(--border-color)',
      background: 'rgba(7, 10, 19, 0.9)',
      backdropFilter: 'blur(16px)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '16px 32px'
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Enterprise Brand Logo & Badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'var(--grad-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 25px rgba(99, 102, 241, 0.5)'
          }}>
            <Sparkles size={24} color="#fff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.5px', background: 'linear-gradient(135deg, #fff 30%, #a5b4fc 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Smart Resume Screener
              </h1>
              <span className="badge" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4', border: '1px solid rgba(6, 182, 212, 0.3)' }}>
                RAG Engine v1.0
              </span>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              AI Recruiter Operations • Semantic Vector Hybrid Search • Audit Citations
            </p>
          </div>
        </div>

        {/* Right Status Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          
          {/* Active Candidate Count Indicator */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.82rem',
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid var(--border-color)',
            padding: '6px 12px',
            borderRadius: '20px',
            color: 'var(--text-muted)'
          }}>
            <Users size={14} color="var(--accent-cyan)" />
            <strong style={{ color: '#fff' }}>{candidateCount}</strong> Candidate{candidateCount === 1 ? '' : 's'} Ingested
          </div>

          {/* Backend Status Pill */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.8rem',
            color: '#10b981',
            background: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            padding: '6px 12px',
            borderRadius: '20px',
            fontWeight: 600
          }}>
            <Activity size={14} color="#10b981" /> API Connected (RAG Engine Ready)
          </div>

          {/* API Key Modal Button */}
          <button 
            id="btn-api-key"
            className="btn-secondary" 
            onClick={() => setShowKeyModal(true)}
            style={{ fontSize: '0.85rem' }}
          >
            <Key size={15} color={apiKey ? "#10b981" : "var(--text-muted)"} />
            {apiKey ? "Gemini Key Active" : "Add Gemini Key"}
          </button>
        </div>
      </div>

      {/* API Key Modal */}
      {showKeyModal && (
        <div className="drawer-overlay" style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '28px', background: '#0f172a' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Key size={20} color="var(--accent-primary)" /> Gemini API Key Config
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '18px', lineHeight: 1.5 }}>
              Enter a Google Gemini API key to enable LLM semantic scoring and questions generation, or leave blank to use the built-in fast local RAG evaluator.
            </p>
            <input 
              id="input-gemini-key"
              type="password" 
              className="form-control" 
              placeholder="AIzaSy..."
              value={tempKey}
              onChange={(e) => setTempKey(e.target.value)}
              style={{ marginBottom: '20px' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn-secondary" onClick={() => setShowKeyModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleSaveKey}>
                <Check size={16} /> Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
