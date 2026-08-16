import React from 'react';
import { UploadCloud, FileCode2, Cpu, Award, Check } from 'lucide-react';

export default function StepWizard({ currentStep, setStep, candidateCount, hasResults }) {
  const steps = [
    { id: 1, label: '1. Candidate Pool', desc: 'Upload PDF/DOCX Resumes', icon: UploadCloud },
    { id: 2, label: '2. Job & Filters', desc: 'Define Role & Criteria', icon: FileCode2 },
    { id: 3, label: '3. RAG Screening', desc: 'Vector Search & Scoring', icon: Cpu },
    { id: 4, label: '4. Leaderboard & Insights', desc: 'Rankings & Interview Probes', icon: Award }
  ];

  return (
    <div className="glass-panel" style={{ padding: '16px 24px', marginBottom: '32px', background: 'rgba(15, 23, 42, 0.85)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        {steps.map((step) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const isCompleted = (step.id === 1 && candidateCount > 0) || (step.id === 4 && hasResults) || currentStep > step.id;

          return (
            <div 
              key={step.id}
              id={`wizard-step-${step.id}`}
              onClick={() => setStep(step.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: 'var(--radius-sm)',
                background: isActive 
                  ? 'rgba(99, 102, 241, 0.18)' 
                  : 'rgba(255, 255, 255, 0.02)',
                border: isActive 
                  ? '1px solid var(--accent-primary)' 
                  : '1px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              title={`Click to switch to Step ${step.id}`}
            >
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: isActive 
                  ? 'var(--grad-primary)' 
                  : isCompleted 
                    ? 'rgba(16, 185, 129, 0.2)' 
                    : 'rgba(255, 255, 255, 0.05)',
                color: isCompleted && !isActive ? '#10b981' : '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {isCompleted && !isActive ? <Check size={18} /> : <Icon size={18} />}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <h4 style={{ 
                  fontSize: '0.88rem', 
                  fontWeight: 600, 
                  color: isActive ? '#fff' : 'var(--text-main)',
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden'
                }}>
                  {step.label}
                </h4>
                <p style={{ 
                  fontSize: '0.74rem', 
                  color: isActive ? 'var(--accent-cyan)' : 'var(--text-muted)',
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden'
                }}>
                  {step.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
