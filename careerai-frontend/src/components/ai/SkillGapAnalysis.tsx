import React, { useState } from 'react';

export default function SkillGapAnalysis({ resumeText, jobDescription }: { resumeText: string, jobDescription: string }) {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    setLoading(true);
    const res = await fetch('/api/ai/skill-gap/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('authToken')}` },
      body: JSON.stringify({ resume_text: resumeText, job_description: jobDescription }),
    });
    const data = await res.json();
    setResult(data);
    setLoading(false);
  };

  return (
    <div>
      <button onClick={analyze} disabled={loading}>
        {loading ? 'Analyzing...' : 'Analyze Skill Gap'}
      </button>
      {result && (
        <div>
          <h4>Matched Skills: {result.matched_skills.join(', ')}</h4>
          <h4>Missing Skills: {result.missing_skills.join(', ')}</h4>
        </div>
      )}
    </div>
  );
} 