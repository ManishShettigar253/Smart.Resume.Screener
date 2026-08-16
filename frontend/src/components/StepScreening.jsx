import React, { useEffect, useState } from 'react';
import { Cpu, Sparkles, Database, CheckCircle2, FileSearch, HelpCircle } from 'lucide-react';

export default function StepScreening({ candidateCount, onComplete }) {
  const [progress, setProgress] = useState(10);
  const [currentStepText, setCurrentStepText] = useState("Extracting functional section chunks...");

  useEffect(() => {
    const timer1 = setTimeout(() => {
      setProgress(35);
      setCurrentStepText("Generating vector embeddings & indexing in ChromaDB...");
    }, 800);

    const timer2 = setTimeout(() => {
      setProgress(65);
      setCurrentStepText("Running RAG hybrid retrieval across Job Description criteria...");
    }, 1800);

    const timer3 = setTimeout(() => {
      setProgress(90);
      setCurrentStepText("AI LLM scoring & generating tailored phone-screen interview questions...");
    }, 2800);

    const timer4 = setTimeout(() => {
      setProgress(100);
      setCurrentStepText("Screening complete! Building Candidate Leaderboard...");
      setTimeout(() => {
        onComplete();
      }, 600);
    }, 3800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, []);

  const pipelineSteps = [
    { label: "Document Ingestion & Section Chunking", icon: Database, done: progress >= 35 },
    { label: "Vector Search & Semantic Retrieval", icon: FileSearch, done: progress >= 65 },
    { label: "AI Scoring & Hard Filter Validation", icon: Cpu, done: progress >= 90 },
    { label: "Interview Question Generation", icon: HelpCircle, done: progress >= 100 }
  ];

  return (
    <div className="glass-panel pulse-glow" style={{ padding: '60px 40px', maxWidth: '720px', margin: '40px auto', textAlign: 'center' }}>
      
      <div style={{
        width: '72px',
        height: '72px',
        borderRadius: '20px',
        background: 'var(--grad-cyan)',
        margin: '0 auto 24px auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 0 35px rgba(6, 182, 212, 0.5)'
      }}>
        <Sparkles size={36} color="#fff" />
      </div>

      <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '8px' }}>
        Screening & Matching Candidates
      </h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '36px' }}>
        RAG engine is scoring {candidateCount} candidate profile{candidateCount === 1 ? '' : 's'} against JD requirements.
      </p>

      {/* Glowing Progress Bar */}
      <div style={{
        width: '100%',
        height: '10px',
        background: 'rgba(255, 255, 255, 0.08)',
        borderRadius: '5px',
        overflow: 'hidden',
        marginBottom: '20px'
      }}>
        <div style={{
          width: `${progress}%`,
          height: '100%',
          background: 'var(--grad-primary)',
          borderRadius: '5px',
          transition: 'width 0.6s ease',
          boxShadow: '0 0 15px rgba(99, 102, 241, 0.8)'
        }} />
      </div>

      <p style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', fontWeight: 600, marginBottom: '40px' }}>
        {currentStepText}
      </p>

      {/* Step checklist */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', textAlign: 'left', maxWidth: '480px', margin: '0 auto' }}>
        {pipelineSteps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div key={idx} style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              background: step.done ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 255, 255, 0.03)',
              border: step.done ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Icon size={18} color={step.done ? '#10b981' : 'var(--text-muted)'} />
                <span style={{ fontSize: '0.88rem', fontWeight: 500, color: step.done ? '#fff' : 'var(--text-muted)' }}>
                  {step.label}
                </span>
              </div>
              {step.done ? (
                <CheckCircle2 size={18} color="#10b981" />
              ) : (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Pending...</span>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
}
