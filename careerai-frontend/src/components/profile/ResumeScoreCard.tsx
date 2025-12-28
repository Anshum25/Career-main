import React, { useEffect, useState } from 'react';

export default function ResumeScoreCard() {
  const [score, setScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/profile/resume-score/', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken')}` }
    })
      .then(res => res.json())
      .then(data => setScore(data.score))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="resume-score-card">
      {loading ? (
        <span>Loading score...</span>
      ) : (
        <span>
          Resume Score: <b>{score !== null ? score : 'Not scored yet'}</b>
        </span>
      )}
    </div>
  );
} 