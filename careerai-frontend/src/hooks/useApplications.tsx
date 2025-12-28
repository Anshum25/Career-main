import { useState, useEffect } from 'react';

interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  appliedAt: Date;
  status: 'applied' | 'shortlisted' | 'interview' | 'rejected' | 'hired';
}

export function useApplications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);

  // Clear applications and localStorage (call this on logout)
  const clearApplications = () => {
    setApplications([]);
    localStorage.removeItem('jobApplications');
  };

  // Load applications from localStorage on mount
  useEffect(() => {
    const savedApplications = localStorage.getItem('jobApplications');
    let localApps: Application[] = [];
    if (savedApplications) {
      try {
        const parsed = JSON.parse(savedApplications);
        localApps = parsed.map((app: any) => ({
          ...app,
          appliedAt: new Date(app.appliedAt)
        }));
        setApplications(localApps);
      } catch (error) {
        console.error('Error parsing saved applications:', error);
      }
    }
    // Fetch from backend and merge
    const fetchBackendApplications = async () => {
      setLoading(true);
      try {
        const access = localStorage.getItem("authToken") || localStorage.getItem("access");
        const response = await fetch("/api/accounts/job-applications/", {
          headers: { Authorization: `Bearer ${access}` },
        });
        if (response.ok) {
          const data = await response.json();
          const backendApps: Application[] = data.map((app: any) => ({
            id: app.id?.toString() || Math.random().toString(36).substr(2, 9),
            jobId: app.job?.toString() || '',
            jobTitle: app.job_title || '',
            companyName: app.company_name || '',
            appliedAt: new Date(app.applied_at),
            status: app.status || 'applied',
          }));
          // Only use backend apps for the current user
          setApplications(backendApps);
        }
      } catch (error) {
        console.error('Error fetching backend applications:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBackendApplications();
  }, []);

  // Save applications to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('jobApplications', JSON.stringify(applications));
  }, [applications]);

  const addApplication = (application: Omit<Application, 'id'>) => {
    const newApplication: Application = {
      ...application,
      id: Math.random().toString(36).substr(2, 9),
    };
    setApplications(prev => [newApplication, ...prev]);
    return newApplication;
  };

  const updateApplicationStatus = (applicationId: string, status: Application['status']) => {
    setApplications(prev => 
      prev.map(app => 
        app.id === applicationId ? { ...app, status } : app
      )
    );
  };

  const getApplicationByJobId = (jobId: string) => {
    return applications.find(app => app.jobId === jobId);
  };

  const hasAppliedToJob = (jobId: string | number) => {
    return applications.some(app => String(app.jobId) === String(jobId));
  };

  const getApplicationsCount = () => applications.length;

  const getRecentApplications = (count: number = 5) => {
    return applications.slice(0, count);
  };

  const refreshApplications = async () => {
    setLoading(true);
    try {
      const access = localStorage.getItem("authToken") || localStorage.getItem("access");
      const response = await fetch("/api/accounts/job-applications/", {
        headers: { Authorization: `Bearer ${access}` },
      });
      if (response.ok) {
        const data = await response.json();
        const backendApps = data.map((app: any) => ({
          id: app.id?.toString() || Math.random().toString(36).substr(2, 9),
          jobId: app.job?.toString() || '',
          jobTitle: app.job_title || '',
          companyName: app.company_name || '',
          appliedAt: new Date(app.applied_at),
          status: app.status || 'applied',
        }));
        // Merge backend and local, avoiding duplicates
        setApplications(prev => {
          const merged = [...backendApps];
          prev.forEach(localApp => {
            if (!backendApps.some(b => String(b.jobId) === String(localApp.jobId))) {
              merged.push(localApp);
            }
          });
          return merged;
        });
      }
    } catch (error) {
      console.error('Error refreshing applications:', error);
    } finally {
      setLoading(false);
    }
  };

  return {
    applications,
    loading,
    addApplication,
    updateApplicationStatus,
    getApplicationByJobId,
    hasAppliedToJob,
    getApplicationsCount,
    getRecentApplications,
    refreshApplications,
    clearApplications, // <-- call this on logout
  };
} 