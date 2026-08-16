import React, { useState } from 'react';
import { X, CheckCircle2, AlertOctagon, HelpCircle, FileText, Copy, Check, Quote, Award, ExternalLink } from 'lucide-react';

export default function CandidateDrawer({ candidate, onClose }) {
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [activeTab, setActiveTab] = useState('citations'); // 'citations' | 'questions' | 'overview'

  if (!candidate) return null;

  const handleCopyQuestion = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const badgeClass = candidate.status === 'Shortlist' 
    ? 'badge-shortlist' 
    : candidate.status === 'Review' 
      ? 'badge-review' 
      : 'badge-reject';

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
        
        {/* Top Drawer Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>{candidate.name}</h2>
              <span className={`badge ${badgeClass}`}>{candidate.status}</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {candidate.email} • {candidate.phone} • {candidate.filename}
            </p>
          </div>
          <button 
            id="btn-close-drawer"
            className="btn-secondary" 
            onClick={onClose} 
            style={{ padding: '8px', borderRadius: '50%' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Score & YOE Card */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(99, 102, 241, 0.1)' }}>
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '2px' }}>RAG Match Score</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
              {candidate.match_score}%
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '2px' }}>Verified Experience</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>
              {candidate.yoe_verified.toFixed(1)} Years
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '2px' }}>Hard Filter Pass</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: candidate.hard_filter_pass ? '#10b981' : '#ef4444' }}>
              {candidate.hard_filter_pass ? "✓ Verified" : "✕ Violation"}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', gap: '16px' }}>
          <button 
            id="tab-citations"
            onClick={() => setActiveTab('citations')}
            style={{
              padding: '10px 16px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'citations' ? '2px solid var(--accent-primary)' : '2px solid transparent',
              color: activeTab === 'citations' ? '#fff' : 'var(--text-muted)',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Quote size={16} /> Source Citations ({candidate.citations ? candidate.citations.length : 0})
          </button>

          <button 
            id="tab-questions"
            onClick={() => setActiveTab('questions')}
            style={{
              padding: '10px 16px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'questions' ? '2px solid var(--accent-primary)' : '2px solid transparent',
              color: activeTab === 'questions' ? '#fff' : 'var(--text-muted)',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <HelpCircle size={16} /> Phone Screen Probes ({candidate.interview_questions ? candidate.interview_questions.length : 0})
          </button>

          <button 
            id="tab-overview"
            onClick={() => setActiveTab('overview')}
            style={{
              padding: '10px 16px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'overview' ? '2px solid var(--accent-primary)' : '2px solid transparent',
              color: activeTab === 'overview' ? '#fff' : 'var(--text-muted)',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Award size={16} /> Competencies Breakdown
          </button>
        </div>

        {/* Tab 1: Source Citations */}
        {activeTab === 'citations' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Audit-ready evidence snippets pulled by RAG retriever from candidate's resume text:
            </p>
            {(!candidate.citations || candidate.citations.length === 0) ? (
              <p style={{ color: 'var(--text-dim)', fontSize: '0.88rem' }}>No citation snippets found.</p>
            ) : (
              candidate.citations.map((cit, idx) => (
                <div key={idx} className="glass-panel" style={{ padding: '16px', borderLeft: '3px solid var(--accent-primary)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>
                      Section: {cit.section}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Citation #{idx + 1}</span>
                  </div>
                  <blockquote style={{ fontStyle: 'italic', fontSize: '0.88rem', color: '#e5e7eb', lineHeight: 1.5 }}>
                    "{cit.quote}"
                  </blockquote>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Tailored Phone Screen Questions */}
        {activeTab === 'questions' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              AI-generated phone-screen questions tailored specifically to test {candidate.name}'s flagged gaps and stated experience:
            </p>

            {candidate.interview_questions && candidate.interview_questions.map((q, idx) => (
              <div key={idx} className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{
                    background: 'rgba(99, 102, 241, 0.15)',
                    color: 'var(--accent-primary)',
                    padding: '3px 10px',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    fontWeight: 700
                  }}>
                    {q.focus_area}
                  </span>
                  <button 
                    id={`btn-copy-q-${idx}`}
                    className="btn-secondary" 
                    onClick={() => handleCopyQuestion(q.question, idx)}
                    style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                  >
                    {copiedIdx === idx ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                    {copiedIdx === idx ? "Copied!" : "Copy Question"}
                  </button>
                </div>

                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff', lineHeight: 1.4 }}>
                  {idx + 1}. {q.question}
                </h4>

                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', background: 'rgba(0,0,0,0.2)', padding: '10px 14px', borderRadius: '6px' }}>
                  <strong style={{ color: 'var(--text-main)' }}>Why Ask:</strong> {q.rationale}
                </div>

                <div style={{ fontSize: '0.8rem', color: '#10b981', background: 'rgba(16, 185, 129, 0.08)', padding: '10px 14px', borderRadius: '6px' }}>
                  <strong style={{ color: '#10b981' }}>Expected Criteria:</strong> {q.expected_answer}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Overview & Competencies */}
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {candidate.hard_filter_reasons && candidate.hard_filter_reasons.length > 0 && (
              <div style={{ padding: '14px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.4)' }}>
                <div style={{ color: '#ef4444', fontWeight: 700, fontSize: '0.88rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertOctagon size={16} /> Hard Filter Warnings
                </div>
                <ul style={{ paddingLeft: '20px', fontSize: '0.82rem', color: '#fca5a5' }}>
                  {candidate.hard_filter_reasons.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            )}

            <div>
              <h4 style={{ fontSize: '0.9rem', color: '#10b981', marginBottom: '10px', fontWeight: 700 }}>
                Matched Technical Skills ({candidate.skills_matched.length})
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {candidate.skills_matched.map((s, i) => (
                  <span key={i} style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '4px 12px', borderRadius: '6px', fontSize: '0.82rem' }}>
                    ✓ {s}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '0.9rem', color: '#ef4444', marginBottom: '10px', fontWeight: 700 }}>
                Missing Gaps & Requirements ({candidate.skills_missing.length})
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {candidate.skills_missing.length === 0 ? (
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>No missing core technical skills identified.</span>
                ) : (
                  candidate.skills_missing.map((s, i) => (
                    <span key={i} style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', padding: '4px 12px', borderRadius: '6px', fontSize: '0.82rem' }}>
                      ✕ {s}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
