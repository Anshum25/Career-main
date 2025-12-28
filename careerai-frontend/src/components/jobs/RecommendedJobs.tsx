import React, { useEffect, useState } from 'react';
import { jobsApi } from '@/lib/api';
import { Job } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

export default function RecommendedJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobsApi.getRecommendedJobs().then(setJobs).finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading recommended jobs...</div>;
  if (!jobs.length) return <div>No recommended jobs found.</div>;

  return (
    <Card aria-label="Recommended Jobs" tabIndex={0}>
      <CardHeader>
        <CardTitle>Recommended for You</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {jobs.map((job) => (
          <div key={job.id} className="flex items-start gap-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors" tabIndex={0} aria-label={`Job: ${job.title}`} title={job.title}>
            <div className="flex-1 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-medium">{job.title}</h4>
                  <p className="text-sm text-muted-foreground">{job.company_name}</p>
                </div>
                <Badge variant="secondary" title="Match Score">{job.matchScore}% match</Badge>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div>{job.location}</div>
                <div>{job.work_mode?.join ? job.work_mode.join(', ') : job.work_mode}</div>
                <div>
                  ${job.salary_min / 1000}k - ${job.salary_max / 1000}k
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" asChild tabIndex={0} aria-label="View Details" title="View Details">
                  <Link to={`/jobs/${job.id}`}>View Details</Link>
                </Button>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
} 