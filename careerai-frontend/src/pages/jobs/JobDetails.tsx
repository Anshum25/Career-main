import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { jobsApi } from "@/lib/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Clock,
  DollarSign,
  Users,
  Building2,
  Calendar,
} from "lucide-react";
import QuickApplyModal from "@/components/jobs/QuickApplyModal";
import { useApplications } from "@/hooks/useApplications";

export default function JobDetails() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isQuickApplyOpen, setIsQuickApplyOpen] = useState(false);
  const applicationsHook = useApplications();
  const hasApplied = job ? applicationsHook.hasAppliedToJob(job.id) : false;

  useEffect(() => {
    async function fetchJob() {
      try {
        const data = await jobsApi.getJob(id);
        setJob(data);
      } catch (e) {
        setJob(null);
      } finally {
        setLoading(false);
      }
    }
    fetchJob();
  }, [id]);

  if (loading) return <div>Loading...</div>;
  if (!job) return <div>Job not found.</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="space-y-6">
        {/* Header Section */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="space-y-2">
                <CardTitle className="text-2xl">{job.title}</CardTitle>
                <CardDescription className="flex items-center gap-2 text-base">
                  <Building2 className="h-4 w-4" />
                  {job.company_name || "Unknown Company"}
                </CardDescription>
              </div>
              <Button 
                size="lg" 
                className="w-fit" 
                onClick={() => setIsQuickApplyOpen(true)}
                disabled={hasApplied}
                variant={hasApplied ? "secondary" : "default"}
              >
                {hasApplied ? "Applied" : "Apply Now"}
              </Button>
            </div>

            <div className="flex flex-wrap gap-4 pt-4">
              <div className="flex items-center gap-1 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span className="text-sm">{job.location || "-"}</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span className="text-sm">{job.job_type || "-"}</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <DollarSign className="h-4 w-4" />
                <span className="text-sm">
                  {job.salary_min && job.salary_max
                    ? `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`
                    : "Not disclosed"}
                  {job.salary_period ? ` / ${job.salary_period}` : ""}
                </span>
              </div>
              {job.application_deadline && (
              <div className="flex items-center gap-1 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                  <span className="text-sm">
                    Apply by: {new Date(job.application_deadline).toLocaleDateString()}
                  </span>
              </div>
              )}
            </div>

            {/* Tags, if any */}
            {Array.isArray(job.work_mode) && job.work_mode.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
                {job.work_mode.map((mode: string) => (
                  <Badge key={mode} variant="secondary">
                    {mode}
                </Badge>
              ))}
            </div>
            )}
          </CardHeader>
        </Card>

        {/* Job Description */}
        <Card>
          <CardHeader>
            <CardTitle>Job Description</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none">
              <p className="whitespace-pre-line text-muted-foreground leading-relaxed">
                {job.description}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Requirements */}
        {Array.isArray(job.required_skills) && job.required_skills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Requirements</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
                {job.required_skills.map((requirement: string, index: number) => (
                <li key={index} className="flex items-start gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <span className="text-muted-foreground">{requirement}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        )}

        {/* Key Responsibilities */}
        {Array.isArray(job.key_responsibilities) && job.key_responsibilities.length > 0 && (
        <Card>
          <CardHeader>
              <CardTitle>Key Responsibilities</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
                {job.key_responsibilities.map((resp: string, index: number) => (
                <li key={index} className="flex items-start gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <span className="text-muted-foreground">{resp}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        )}

        {/* Apply Section */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div>
                <h3 className="font-semibold">Ready to apply?</h3>
                <p className="text-muted-foreground text-sm">
                  Join {job.company_name || "the company"} and take your career to the next level.
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline">Save Job</Button>
                <Button 
                  onClick={() => setIsQuickApplyOpen(true)}
                  disabled={hasApplied}
                  variant={hasApplied ? "secondary" : "default"}
                >
                  {hasApplied ? "Applied" : "Apply Now"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Apply Modal */}
      <QuickApplyModal
        isOpen={isQuickApplyOpen}
        onClose={() => setIsQuickApplyOpen(false)}
        job={job}
        applicationsHook={applicationsHook}
        onApplicationSubmit={(applicationData) => {
          console.log("Application submitted:", applicationData);
        }}
      />
    </div>
  );
}
