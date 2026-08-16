import React, { useState } from 'react';
import { FileText, Sliders, Play, Plus, X, MapPin, Briefcase, Sparkles } from 'lucide-react';

export default function StepRoleDefinition({ 
  jdRequest, 
  setJdRequest, 
  onRunScreening, 
  candidateCount 
}) {
  const [skillInput, setSkillInput] = useState('');

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (skillInput.trim() && !jdRequest.required_skills.includes(skillInput.trim())) {
      setJdRequest({
        ...jdRequest,
        required_skills: [...jdRequest.required_skills, skillInput.trim()]
      });
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setJdRequest({
      ...jdRequest,
      required_skills: jdRequest.required_skills.filter(s => s !== skillToRemove)
    });
  };

  const isFormValid = jdRequest.jd_text && jdRequest.jd_text.trim().length > 10;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '28px' }}>
        
        {/* Main Job Description Input Form */}
        <div className="glass-panel" style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Briefcase size={22} color="var(--accent-primary)" />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Define Job Requirements & Criteria</h3>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
              Target Job Title
            </label>
            <input 
              id="input-jd-title"
              type="text" 
              className="form-control" 
              placeholder="e.g. Senior Software Engineer / Full-Stack Developer"
              value={jdRequest.title}
              onChange={(e) => setJdRequest({ ...jdRequest, title: e.target.value })}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
              Job Description (JD Text)
            </label>
            <textarea 
              id="input-jd-text"
              className="form-control" 
              placeholder="Paste job description responsibilities, required qualifications, key project scope, and technical expectations..."
              rows={10}
              value={jdRequest.jd_text}
              onChange={(e) => setJdRequest({ ...jdRequest, jd_text: e.target.value })}
            />
          </div>
        </div>

        {/* Hard Filters Panel */}
        <div className="glass-panel" style={{ padding: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Sliders size={20} color="var(--accent-cyan)" />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Rule-Based Hard Filters</h3>
            </div>

            {/* Min YOE */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                  Min Experience (YOE):
                </label>
                <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
                  {jdRequest.min_yoe} {jdRequest.min_yoe === 1 ? 'Year' : 'Years'}
                </span>
              </div>
              <input 
                id="input-min-yoe"
                type="range" 
                min="0" 
                max="10" 
                step="0.5"
                value={jdRequest.min_yoe}
                onChange={(e) => setJdRequest({ ...jdRequest, min_yoe: parseFloat(e.target.value) || 0 })}
                style={{ width: '100%', accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
              />
            </div>

            {/* Mandatory Tech Stack Tags */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                Mandatory Tech Competencies
              </label>
              
              <form onSubmit={handleAddSkill} style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <input 
                  id="input-add-skill"
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. React, Spring Boot (Press Enter)"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                />
                <button id="btn-add-skill" type="submit" className="btn-secondary" style={{ padding: '8px 12px' }}>
                  <Plus size={16} />
                </button>
              </form>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', minHeight: '40px' }}>
                {jdRequest.required_skills.length === 0 ? (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>No mandatory skills added yet.</span>
                ) : (
                  jdRequest.required_skills.map((skill, i) => (
                    <span key={i} style={{
                      background: 'rgba(99, 102, 241, 0.2)',
                      border: '1px solid var(--accent-primary)',
                      color: '#fff',
                      padding: '4px 10px',
                      borderRadius: '16px',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      {skill}
                      <X size={12} style={{ cursor: 'pointer' }} onClick={() => handleRemoveSkill(skill)} />
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Preferred Location */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                Location Preference (Optional)
              </label>
              <div style={{ position: 'relative' }}>
                <MapPin size={16} color="var(--text-dim)" style={{ position: 'absolute', left: '12px', top: '14px' }} />
                <input 
                  id="input-location"
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. Remote, San Francisco, CA, Hybrid"
                  value={jdRequest.location || ''}
                  onChange={(e) => setJdRequest({ ...jdRequest, location: e.target.value })}
                  style={{ paddingLeft: '36px' }}
                />
              </div>
            </div>
          </div>

          {/* Trigger Button */}
          <div style={{ marginTop: '24px' }}>
            <button 
              id="btn-run-screening"
              className="btn-primary" 
              onClick={onRunScreening}
              disabled={!isFormValid}
              style={{ width: '100%', justifyContent: 'center', padding: '14px' }}
            >
              <Play size={18} /> Screen & Match ({candidateCount} Resumes)
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
