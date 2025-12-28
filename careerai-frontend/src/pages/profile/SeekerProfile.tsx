import React, { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface SeekerProfileData {
  full_name: string;
  resume: string | null;
  desired_job_title: string;
  experience_level: string;
  education: string;
  location_preference: string;
  employment_type: string;
  skills: { id: number; name: string }[];
  linkedin_url: string;
  portfolio_website: string;
  github_url: string;
  languages_known: string;
}

const SeekerProfile: React.FC = () => {
  const [profile, setProfile] = useState<SeekerProfileData | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState<any>({});
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const access = localStorage.getItem('access');

  useEffect(() => {
    fetch('http://localhost:8000/api/auth/seeker/profile/', {
      headers: { 'Authorization': `Bearer ${access}` },
    })
      .then(res => res.json())
      .then(data => {
        setProfile(data);
        setForm(data);
      });
  }, [access]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setResumeFile(e.target.files?.[0] || null);
  };

  const handleSave = async () => {
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (key === 'skills' && Array.isArray(value)) {
          value.forEach((skill: any, idx: number) => {
            formData.append(`skills[${idx}][name]`, skill.name);
          });
        } else {
          formData.append(key, value ?? '');
        }
      });
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }
      const res = await fetch('http://localhost:8000/api/auth/seeker/profile/', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${access}`,
        },
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Update failed');
      }
      const updated = await res.json();
      setProfile(updated);
      setEditMode(false);
      setResumeFile(null);
    } catch (err: any) {
      setError(err.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  if (!profile) return <div>Loading...</div>;

  return (
    <div className="max-w-xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4">My Profile</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      {!editMode ? (
        <div className="space-y-2">
          <div><b>Name:</b> {profile.full_name}</div>
          <div><b>Desired Job Title:</b> {profile.desired_job_title}</div>
          <div><b>Experience Level:</b> {profile.experience_level}</div>
          <div><b>Education:</b> {profile.education}</div>
          <div><b>Location Preference:</b> {profile.location_preference}</div>
          <div><b>Employment Type:</b> {profile.employment_type}</div>
          <div><b>Skills:</b> {profile.skills.map(s => s.name).join(', ')}</div>
          <div><b>LinkedIn:</b> <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer">{profile.linkedin_url}</a></div>
          <div><b>Portfolio:</b> <a href={profile.portfolio_website} target="_blank" rel="noopener noreferrer">{profile.portfolio_website}</a></div>
          <div><b>GitHub:</b> <a href={profile.github_url} target="_blank" rel="noopener noreferrer">{profile.github_url}</a></div>
          <div><b>Languages Known:</b> {profile.languages_known}</div>
          <div><b>Resume:</b> {profile.resume ? <a href={profile.resume} target="_blank" rel="noopener noreferrer">Download</a> : 'Not uploaded'}</div>
          <Button onClick={() => setEditMode(true)}>Edit Profile</Button>
        </div>
      ) : (
        <div className="space-y-4">
          <Label>Full Name</Label>
          <Input name="full_name" value={form.full_name || ''} onChange={handleChange} />
          <Label>Desired Job Title</Label>
          <Input name="desired_job_title" value={form.desired_job_title || ''} onChange={handleChange} />
          <Label>Experience Level</Label>
          <Input name="experience_level" value={form.experience_level || ''} onChange={handleChange} />
          <Label>Education</Label>
          <Input name="education" value={form.education || ''} onChange={handleChange} />
          <Label>Location Preference</Label>
          <Input name="location_preference" value={form.location_preference || ''} onChange={handleChange} />
          <Label>Employment Type</Label>
          <Input name="employment_type" value={form.employment_type || ''} onChange={handleChange} />
          <Label>Languages Known</Label>
          <Input name="languages_known" value={form.languages_known || ''} onChange={handleChange} />
          <Label>LinkedIn URL</Label>
          <Input name="linkedin_url" value={form.linkedin_url || ''} onChange={handleChange} />
          <Label>Portfolio Website</Label>
          <Input name="portfolio_website" value={form.portfolio_website || ''} onChange={handleChange} />
          <Label>GitHub URL</Label>
          <Input name="github_url" value={form.github_url || ''} onChange={handleChange} />
          <Label>Resume</Label>
          <Input type="file" onChange={handleResumeChange} />
          <div className="flex gap-2 mt-4">
            <Button onClick={handleSave} disabled={loading}>{loading ? 'Saving...' : 'Save'}</Button>
            <Button variant="outline" onClick={() => { setEditMode(false); setForm(profile); setResumeFile(null); }}>Cancel</Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeekerProfile; 