import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import StepWizard from './components/StepWizard';
import StepIngestion from './components/StepIngestion';
import StepRoleDefinition from './components/StepRoleDefinition';
import StepScreening from './components/StepScreening';
import Leaderboard from './components/Leaderboard';
import CandidateDrawer from './components/CandidateDrawer';

const API_BASE = "http://localhost:8000/api";

export default function App() {
  const [apiKey, setApiKey] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const [jdRequest, setJdRequest] = useState({
    title: "",
    jd_text: "",
    min_yoe: 2.0,
    required_skills: [],
    location: ""
  });

  const [screeningResults, setScreeningResults] = useState([]);

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    try {
      const res = await fetch(`${API_BASE}/resumes`);
      if (res.ok) {
        const data = await res.json();
        setCandidates(data);
      }
    } catch (e) {
      console.log("Backend API offline or unreachable:", e);
    }
  };

  const handleUpload = async (files) => {
    setLoading(true);
    const formData = new FormData();
    files.forEach(f => formData.append('files', f));

    try {
      const res = await fetch(`${API_BASE}/resumes/upload`, {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        await fetchCandidates();
      }
    } catch (e) {
      alert("Error uploading resumes. Please verify FastAPI backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleClearPool = async () => {
    try {
      const res = await fetch(`${API_BASE}/resumes`, { method: 'DELETE' });
      if (res.ok) {
        setCandidates([]);
        setScreeningResults([]);
      }
    } catch (e) {
      console.error("Error clearing candidate pool:", e);
    }
  };

  const handleDeleteCandidate = async (cid) => {
    try {
      const res = await fetch(`${API_BASE}/resumes/${cid}`, { method: 'DELETE' });
      if (res.ok) {
        setCandidates(prev => prev.filter(c => c.id !== cid));
        setScreeningResults(prev => prev.filter(c => c.candidate_id !== cid));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleStartScreening = async () => {
    if (candidates.length === 0) {
      alert("Please upload at least 1 resume PDF or DOCX file first.");
      return;
    }
    setCurrentStep(3);
  };

  const handleScreeningComplete = async () => {
    setLoading(true);
    try {
      const payload = {
        ...jdRequest,
        gemini_api_key: apiKey || null
      };

      const res = await fetch(`${API_BASE}/screen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setScreeningResults(data);
        setCurrentStep(4);
      } else {
        const err = await res.json();
        alert(`Screening error: ${err.detail || 'Failed to evaluate resumes.'}`);
        setCurrentStep(2);
      }
    } catch (e) {
      alert("Backend connection error. Make sure FastAPI server is running on port 8000.");
      setCurrentStep(2);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header apiKey={apiKey} setApiKey={setApiKey} candidateCount={candidates.length} />

      <main style={{ maxWidth: '1280px', width: '100%', margin: '0 auto', padding: '32px 24px 60px 24px', flex: 1 }}>
        
        {/* Recruiter Step Wizard */}
        <StepWizard 
          currentStep={currentStep} 
          setStep={(stepNum) => {
            if (stepNum === 4 && screeningResults.length === 0 && candidates.length > 0) {
              handleStartScreening();
              return;
            }
            setCurrentStep(stepNum);
          }}
          candidateCount={candidates.length}
          hasResults={screeningResults.length > 0}
        />

        {/* Phase 1: Ingestion & Pool Setup */}
        {currentStep === 1 && (
          <StepIngestion 
            candidates={candidates}
            onUpload={handleUpload}
            onClearPool={handleClearPool}
            onDeleteCandidate={handleDeleteCandidate}
            onNext={() => setCurrentStep(2)}
            loading={loading}
          />
        )}

        {/* Phase 2: Role Definition & Hard Filters */}
        {currentStep === 2 && (
          <StepRoleDefinition 
            jdRequest={jdRequest}
            setJdRequest={setJdRequest}
            onRunScreening={handleStartScreening}
            candidateCount={candidates.length}
          />
        )}

        {/* Phase 3: Semantic Screening Execution */}
        {currentStep === 3 && (
          <StepScreening 
            candidateCount={candidates.length}
            onComplete={handleScreeningComplete}
          />
        )}

        {/* Phase 4: Leaderboard & Actionable Insights */}
        {currentStep === 4 && (
          <Leaderboard 
            results={screeningResults}
            onSelectCandidate={(cand) => setSelectedCandidate(cand)}
            onResetScreening={() => setCurrentStep(2)}
          />
        )}

      </main>

      {/* Candidate Deep-Dive Modal Drawer */}
      <CandidateDrawer 
        candidate={selectedCandidate} 
        onClose={() => setSelectedCandidate(null)} 
      />
    </div>
  );
}
