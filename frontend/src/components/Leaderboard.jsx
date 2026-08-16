import React, { useState } from 'react';
import { Award, Filter, Search, CheckCircle2, AlertTriangle, XCircle, ArrowUpRight, FileCode, Check, RefreshCw, Download } from 'lucide-react';

export default function Leaderboard({ results, onSelectCandidate, onResetScreening }) {
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [onlyHardFilterPass, setOnlyHardFilterPass] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredResults = results.filter((res) => {
    if (filterStatus !== 'ALL' && res.status.toUpperCase() !== filterStatus) return false;
    if (onlyHardFilterPass && !res.hard_filter_pass) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const nameMatch = res.name.toLowerCase().includes(q);
      const skillMatch = res.skills_matched.some(s => s.toLowerCase().includes(q));
      if (!nameMatch && !skillMatch) return false;
    }
    return true;
  });

  const shortlistCount = results.filter(r => r.status === 'Shortlist').length;
  const reviewCount = results.filter(r => r.status === 'Review').length;
  const rejectCount = results.filter(r => r.status === 'Reject').length;
  const avgScore = results.length > 0 
    ? Math.round(results.reduce((acc, r) => acc + r.match_score, 0) / results.length) 
    : 0;

  const handleExportCSV = () => {
    if (results.length === 0) return;

    const headers = ["Rank", "Candidate Name", "Email", "Phone", "Match Score (%)", "Recommendation Status", "Verified YOE", "Hard Filter Pass", "Matched Skills", "Missing Gaps"];
    const rows = results.map((r, idx) => [
      idx + 1,
      `"${r.name}"`,
      `"${r.email}"`,
      `"${r.phone}"`,
      r.match_score,
      `"${r.status}"`,
      r.yoe_verified,
      r.hard_filter_pass ? "Pass" : "Fail",
      `"${r.skills_matched.join(', ')}"`,
      `"${r.skills_missing.join(', ')}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Recruiter_Candidate_Leaderboard_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Executive Summary Metrics Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
            Candidate Screening Leaderboard
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Ranked by RAG semantic relevance score against target JD criteria
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button id="btn-export-csv" className="btn-secondary" onClick={handleExportCSV}>
            <Download size={15} /> Export Leaderboard CSV
          </button>
          <button id="btn-re-screen" className="btn-primary" onClick={onResetScreening}>
            <RefreshCw size={15} /> Adjust Role Criteria
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
        <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Total Screened</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{results.length}</div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
          <div style={{ fontSize: '0.78rem', color: '#10b981', marginBottom: '4px', fontWeight: 600 }}>Shortlisted</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#10b981' }}>{shortlistCount}</div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', borderColor: 'rgba(245, 158, 11, 0.3)' }}>
          <div style={{ fontSize: '0.78rem', color: '#f59e0b', marginBottom: '4px', fontWeight: 600 }}>Under Review</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f59e0b' }}>{reviewCount}</div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', borderColor: 'rgba(244, 63, 94, 0.3)' }}>
          <div style={{ fontSize: '0.78rem', color: '#f43f5e', marginBottom: '4px', fontWeight: 600 }}>Rejected</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f43f5e' }}>{rejectCount}</div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', marginBottom: '4px', fontWeight: 600 }}>Avg Match Score</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>{avgScore}%</div>
        </div>
      </div>

      {/* Filter & Controls Toolbar */}
      <div className="glass-panel" style={{ padding: '18px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        
        {/* Status Filter Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Filter size={16} color="var(--text-muted)" />
          {['ALL', 'SHORTLIST', 'REVIEW', 'REJECT'].map((status) => (
            <button
              key={status}
              id={`filter-btn-${status.toLowerCase()}`}
              className="btn-secondary"
              onClick={() => setFilterStatus(status)}
              style={{
                fontSize: '0.8rem',
                padding: '6px 14px',
                background: filterStatus === status ? 'var(--grad-primary)' : 'rgba(255,255,255,0.04)',
                color: filterStatus === status ? '#fff' : 'var(--text-main)',
                borderColor: filterStatus === status ? 'var(--accent-primary)' : 'var(--border-color)'
              }}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Search & Hard Filter Checkbox */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <input 
              id="chk-hard-filter"
              type="checkbox" 
              checked={onlyHardFilterPass} 
              onChange={(e) => setOnlyHardFilterPass(e.target.checked)} 
              style={{ accentColor: 'var(--accent-primary)', width: '16px', height: '16px' }}
            />
            Hard Filter Pass Only
          </label>

          <div style={{ position: 'relative', width: '240px' }}>
            <Search size={15} color="var(--text-dim)" style={{ position: 'absolute', left: '12px', top: '11px' }} />
            <input 
              id="input-search-leaderboard"
              type="text" 
              className="form-control" 
              placeholder="Search by name or skill..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ padding: '6px 12px 6px 36px', fontSize: '0.83rem' }}
            />
          </div>
        </div>

      </div>

      {/* Candidate Ranking List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {filteredResults.length === 0 ? (
          <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <p>No candidates match the current filter selection.</p>
          </div>
        ) : (
          filteredResults.map((cand, index) => {
            const badgeClass = cand.status === 'Shortlist' 
              ? 'badge-shortlist' 
              : cand.status === 'Review' 
                ? 'badge-review' 
                : 'badge-reject';

            return (
              <div 
                key={cand.candidate_id}
                id={`candidate-card-${cand.candidate_id}`}
                className="glass-panel"
                style={{
                  padding: '24px',
                  display: 'grid',
                  gridTemplateColumns: '85px 1.6fr 1fr 1fr 150px',
                  alignItems: 'center',
                  gap: '20px'
                }}
              >
                {/* Score Gauge & Rank */}
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    width: '68px',
                    height: '68px',
                    borderRadius: '50%',
                    background: `conic-gradient(var(--accent-primary) ${cand.match_score}%, rgba(255,255,255,0.08) 0)`,
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto'
                  }}>
                    <div style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: '50%',
                      background: '#090e1a',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexDirection: 'column'
                    }}>
                      <span style={{ fontSize: '1.15rem', fontWeight: 800 }}>{cand.match_score}%</span>
                    </div>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '4px', display: 'block', fontWeight: 600 }}>
                    Rank #{index + 1}
                  </span>
                </div>

                {/* Candidate Info */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                    <h3 style={{ fontSize: '1.12rem', fontWeight: 700 }}>{cand.name}</h3>
                    <span className={`badge ${badgeClass}`}>{cand.status}</span>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                    {cand.email} • {cand.yoe_verified.toFixed(1)} YOE Verified
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-main)', lineHeight: 1.45 }}>
                    {cand.summary}
                  </p>
                </div>

                {/* Matched Competencies */}
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#10b981', marginBottom: '6px' }}>
                    Matched Competencies ({cand.skills_matched.length})
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {cand.skills_matched.slice(0, 4).map((s, i) => (
                      <span key={i} style={{
                        background: 'rgba(16, 185, 129, 0.15)',
                        color: '#10b981',
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                        fontSize: '0.72rem',
                        padding: '2px 8px',
                        borderRadius: '4px'
                      }}>
                        ✓ {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Hard Filter Status & Missing Gaps */}
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: cand.hard_filter_pass ? '#10b981' : '#f43f5e', marginBottom: '6px' }}>
                    {cand.hard_filter_pass ? "✓ Hard Filters Passed" : "✕ Hard Filter Violation"}
                  </div>
                  {cand.skills_missing.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {cand.skills_missing.slice(0, 2).map((s, i) => (
                        <span key={i} style={{
                          background: 'rgba(244, 63, 94, 0.12)',
                          color: '#f43f5e',
                          border: '1px solid rgba(244, 63, 94, 0.3)',
                          fontSize: '0.72rem',
                          padding: '2px 8px',
                          borderRadius: '4px'
                        }}>
                          Gap: {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Deep-Dive Inspection Button */}
                <div style={{ textAlign: 'right' }}>
                  <button 
                    id={`btn-inspect-${cand.candidate_id}`}
                    className="btn-primary"
                    onClick={() => onSelectCandidate(cand)}
                    style={{ fontSize: '0.85rem', padding: '10px 16px', width: '100%', justifyContent: 'center' }}
                  >
                    Inspect Deep-Dive <ArrowUpRight size={15} />
                  </button>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
