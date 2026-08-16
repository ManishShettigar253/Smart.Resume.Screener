import React, { useState } from 'react';
import { UploadCloud, FileText, Trash2, ArrowRight, CheckCircle2, User, FileCheck, HardDrive } from 'lucide-react';

export default function StepIngestion({ 
  candidates, 
  onUpload, 
  onClearPool,
  onDeleteCandidate, 
  onNext,
  loading 
}) {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUpload(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(Array.from(e.target.files));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Production Full-Width Resume Dropzone */}
      <div 
        className="glass-panel"
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        style={{
          padding: '48px 32px',
          textAlign: 'center',
          border: dragActive ? '2px dashed var(--accent-primary)' : '2px dashed var(--border-color)',
          background: dragActive ? 'rgba(99, 102, 241, 0.12)' : 'var(--bg-card)',
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <input 
          id="file-upload-input"
          type="file" 
          multiple 
          accept=".pdf,.docx,.doc" 
          onChange={handleFileChange} 
          style={{ display: 'none' }} 
        />
        <label htmlFor="file-upload-input" style={{ cursor: 'pointer', display: 'block' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '18px',
            background: 'var(--grad-primary)',
            margin: '0 auto 20px auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 30px rgba(99, 102, 241, 0.5)'
          }}>
            <UploadCloud size={32} color="#fff" />
          </div>

          <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '8px', letterSpacing: '-0.3px' }}>
            Upload Applicant Resumes (PDF, DOCX)
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', maxWidth: '580px', margin: '0 auto 20px auto', lineHeight: 1.5 }}>
            Automated section parsing extracts Skills, Work Experience, Projects, and Education, generating vector embeddings for RAG retrieval.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', background: 'rgba(255,255,255,0.05)', padding: '4px 12px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              📄 PDF Documents
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', background: 'rgba(255,255,255,0.05)', padding: '4px 12px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              📝 Word DOCX
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', background: 'rgba(255,255,255,0.05)', padding: '4px 12px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              ⚡ Batch Multi-File Upload
            </span>
          </div>

          <span className="btn-primary" style={{ fontSize: '0.9rem', pointerEvents: 'none', padding: '12px 28px' }}>
            Select Files From Device
          </span>
        </label>
      </div>

      {/* Candidate Pool Table */}
      <div className="glass-panel" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <User size={22} color="var(--accent-primary)" />
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                Ingested Applicant Pool ({candidates.length})
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {candidates.length === 0 ? "No resumes uploaded yet" : `${candidates.length} candidate resume profile${candidates.length === 1 ? '' : 's'} indexed & ready for screening`}
              </p>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '10px' }}>
            {candidates.length > 0 && (
              <>
                <button 
                  id="btn-clear-pool"
                  className="btn-secondary"
                  onClick={onClearPool}
                  style={{ color: 'var(--accent-rose)', borderColor: 'rgba(244, 63, 94, 0.3)' }}
                >
                  <Trash2 size={15} /> Clear Pool ({candidates.length})
                </button>
                <button 
                  id="btn-goto-step-2"
                  className="btn-primary" 
                  onClick={onNext}
                >
                  Define Role Requirements <ArrowRight size={16} />
                </button>
              </>
            )}
          </div>
        </div>

        {candidates.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-muted)' }}>
            <FileText size={48} style={{ opacity: 0.25, marginBottom: '14px' }} />
            <h4 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '6px' }}>
              No Resumes Ingested
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', maxWidth: '420px', margin: '0 auto' }}>
              Drag & drop applicant PDF or DOCX resumes above to build your candidate pool for semantic screening.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '14px 16px' }}>Candidate Name</th>
                  <th style={{ padding: '14px 16px' }}>Contact Details</th>
                  <th style={{ padding: '14px 16px' }}>Verified Experience</th>
                  <th style={{ padding: '14px 16px' }}>Parsed Competencies</th>
                  <th style={{ padding: '14px 16px' }}>RAG Chunks</th>
                  <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((cand) => (
                  <tr key={cand.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                    <td style={{ padding: '16px', fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <CheckCircle2 size={16} color="#10b981" />
                        {cand.name}
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: 400 }}>
                        {cand.filename}
                      </span>
                    </td>
                    <td style={{ padding: '16px', color: 'var(--text-muted)' }}>
                      <div>{cand.email}</div>
                      <div style={{ fontSize: '0.78rem' }}>{cand.phone}</div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span style={{
                        background: 'rgba(99, 102, 241, 0.15)',
                        color: 'var(--accent-primary)',
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontWeight: 600,
                        fontSize: '0.8rem'
                      }}>
                        {cand.experience_years.toFixed(1)} YOE
                      </span>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '320px' }}>
                        {cand.skills.slice(0, 5).map((skill, i) => (
                          <span key={i} style={{
                            background: 'rgba(255, 255, 255, 0.06)',
                            border: '1px solid var(--border-color)',
                            fontSize: '0.73rem',
                            padding: '2px 8px',
                            borderRadius: '4px'
                          }}>
                            {skill}
                          </span>
                        ))}
                        {cand.skills.length > 5 && (
                          <span style={{ fontSize: '0.73rem', color: 'var(--text-dim)', alignSelf: 'center' }}>
                            +{cand.skills.length - 5} more
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '16px', color: 'var(--text-muted)' }}>
                      {cand.chunks ? cand.chunks.length : 3} chunks
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <button 
                        className="btn-secondary"
                        onClick={() => onDeleteCandidate(cand.id)}
                        style={{ padding: '6px 10px', color: 'var(--accent-rose)', borderColor: 'rgba(244, 63, 94, 0.3)' }}
                        title="Delete candidate profile"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
