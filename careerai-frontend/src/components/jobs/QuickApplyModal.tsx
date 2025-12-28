import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useApplications } from "@/hooks/useApplications";
import {
  Building2,
  MapPin,
  Clock,
  DollarSign,
  FileText,
  Send,
  CheckCircle,
  User,
  Mail,
  Phone,
  MessageSquare,
  Bookmark,
  Eye,
} from "lucide-react";

interface Job {
  id: string;
  title: string;
  company_name?: string;
  company?: {
    name: string;
  };
  location?: string | { city?: string; state?: string };
  job_type?: string;
  salary_min?: number;
  salary_max?: number;
  salary_period?: string;
}

interface UserProfile {
  full_name: string;
  email: string;
  phone: string;
  resume: string | null;
  desired_job_title: string;
  experience_level: string;
}

interface QuickApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: Job | null;
  applicationsHook: any;
  onApplicationSubmit?: (applicationData: any) => void;
}

export default function QuickApplyModal({
  isOpen,
  onClose,
  job,
  applicationsHook,
  onApplicationSubmit,
}: QuickApplyModalProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const { addApplication, hasAppliedToJob, refreshApplications } = applicationsHook;
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [selectedResume, setSelectedResume] = useState<string>("default");
  const [personalNote, setPersonalNote] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [joiningTime, setJoiningTime] = useState<string>("Immediately");
  const [resumes, setResumes] = useState<Array<{ id: string; name: string; url: string }>>([]);
  // Remove the resume upload input from the form JSX
  // Remove resumeFile state and all related logic

  // Fetch user profile data and resumes when modal opens
  useEffect(() => {
    if (isOpen && user) {
      fetchUserProfile();
      fetchUserResumes();
    }
  }, [isOpen, user]);

  const fetchUserProfile = async () => {
    setLoading(true);
    try {
      const access = localStorage.getItem("authToken") || localStorage.getItem("access");
      const response = await fetch("/api/accounts/seeker/profile/", {
        headers: { Authorization: `Bearer ${access}` },
      });
      
      if (response.ok) {
        const data = await response.json();
        setUserProfile(data);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast({
        title: "Error",
        description: "Failed to load your profile data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchUserResumes = async () => {
    try {
      const access = localStorage.getItem("authToken") || localStorage.getItem("access");
      const response = await fetch("/api/accounts/seeker/profile/", {
        headers: { Authorization: `Bearer ${access}` },
      });
      const data = await response.json();
      console.log("Profile API response:", data); // Debug log
      if (response.ok && data.resume) {
        // data.resume is a URL string
        const fileName = data.resume.split("/").pop();
        setResumes([{ id: "resume", name: fileName, url: data.resume }]);
      } else {
        setResumes([]);
      }
    } catch (error) {
      console.error("Error fetching resumes:", error);
      setResumes([]);
    }
  };

  const handleSubmit = async () => {
    if (!agreeToTerms) {
      toast({
        title: "Terms Required",
        description: "Please agree to the terms and conditions to continue.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('job', job?.id);
      formData.append('cover_letter', personalNote);
      // Remove resumeFile state and all related logic
      const access = localStorage.getItem("authToken") || localStorage.getItem("access");
      const response = await fetch("/api/accounts/job-applications/", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${access}`,
          // Do NOT set Content-Type for FormData
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Backend error response:", errorData);
        // If duplicate application error, update local state and refresh from backend
        if (
          Array.isArray(errorData) &&
          errorData[0] === "You have already applied to this job."
        ) {
          addApplication({
            jobId: job?.id || '',
            jobTitle: job?.title || '',
            companyName: job?.company_name || job?.company?.name || '',
            appliedAt: new Date(),
            status: 'applied',
          });
          await refreshApplications();
          onClose(); // Close the modal after duplicate
        }
        throw new Error("Failed to submit application");
      }

      if (response.ok) {
        // Add to local applications tracking
        addApplication({
          jobId: job?.id || '',
          jobTitle: job?.title || '',
          companyName: job?.company_name || job?.company?.name || '',
          appliedAt: new Date(),
          status: 'applied',
        });
        await refreshApplications();
        setShowSuccess(true);
        toast({
          title: "Application Submitted!",
          description: `Your application for ${job?.title} has been submitted successfully.`,
        });
        // Close the modal after success
        setTimeout(() => {
          onClose();
          setShowSuccess(false);
        }, 3000);

        if (onApplicationSubmit) {
          onApplicationSubmit({
            jobId: job?.id || '',
            jobTitle: job?.title || '',
            companyName: job?.company_name || job?.company?.name || '',
            candidateName: userProfile?.full_name || '',
            candidateEmail: userProfile?.email || '',
            selectedResume: "default", // Indicate if resume was uploaded
            personalNote,
            joiningTime,
            appliedAt: new Date(),
            status: 'applied',
          });
        }
      } else {
        throw new Error("Failed to submit application");
      }
    } catch (error) {
      console.error("Error submitting application:", error);
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your application. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!submitting) {
      onClose();
      setShowSuccess(false);
      setPersonalNote("");
      setAgreeToTerms(false);
      setSelectedResume("default");
      // Remove resumeFile(null) from setResumeFile(null);
    }
  };

  if (!job) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        {showSuccess ? (
          <div className="text-center py-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <DialogTitle className="text-2xl font-bold text-green-600">
              Application Submitted!
            </DialogTitle>
            <DialogDescription className="text-lg mt-2">
              Your application for <strong>{job.title}</strong> has been submitted successfully.
            </DialogDescription>
            <div className="mt-6 space-y-3">
              <Button onClick={() => window.location.href = "/applications"} className="w-full">
                <Eye className="h-4 w-4 mr-2" />
                View My Applications
              </Button>
              <Button variant="outline" onClick={handleClose} className="w-full">
                Continue Browsing
              </Button>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl">Quick Apply</DialogTitle>
              <DialogDescription>
                Apply to <strong>{job.title}</strong> at <strong>{job.company_name || job.company?.name}</strong>
              </DialogDescription>
            </DialogHeader>

            {/* Job Info Card */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-lg mb-2">{job.title}</h3>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Building2 className="h-4 w-4" />
                  {job.company_name || job.company?.name}
                </div>
                {job.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {typeof job.location === 'object' && job.location !== null
                      ? `${job.location.city || ''}${job.location.city && job.location.state ? ', ' : ''}${job.location.state || ''}`
                      : (typeof job.location === 'string' ? job.location : "-")}
                  </div>
                )}
                {job.job_type && (
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {job.job_type}
                  </div>
                )}
                {(job.salary_min || job.salary_max) && (
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-4 w-4" />
                    {job.salary_min && job.salary_max
                      ? `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`
                      : job.salary_min
                      ? `$${job.salary_min.toLocaleString()}+`
                      : `Up to $${job.salary_max?.toLocaleString()}`}
                    {job.salary_period && ` / ${job.salary_period}`}
                  </div>
                )}
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                <p>Loading your profile...</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Pre-filled User Info */}
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Your Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={userProfile?.full_name || ""}
                        disabled
                        className="bg-gray-50 dark:bg-gray-900 text-black dark:text-white"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        value={userProfile?.email || ""}
                        disabled
                        className="bg-gray-50 dark:bg-gray-900 text-black dark:text-white"
                      />
                    </div>
                    <div>
                      <Label htmlFor="experience">Experience Level</Label>
                      <Input
                        id="experience"
                        value={userProfile?.experience_level || ""}
                        disabled
                        className="bg-gray-50 dark:bg-gray-900 text-black dark:text-white"
                      />
                    </div>
                    <div>
                      <Label htmlFor="joining-time">When can you join?</Label>
                      <Select value={joiningTime} onValueChange={setJoiningTime}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select joining time" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Immediately">Immediately</SelectItem>
                          <SelectItem value="Within 2 days">Within 2 days</SelectItem>
                          <SelectItem value="Within 3 days">Within 3 days</SelectItem>
                          <SelectItem value="Within a week">Within a week</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Resume Selection */}
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Resume
                  </h4>
                  {userProfile?.resume && (
                    <a href={userProfile.resume} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                      View Current Resume
                    </a>
                  )}
                </div>

                {/* Personal Note */}
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Personal Note (Optional)
                  </h4>
                  <div>
                    <Label htmlFor="note">Add a brief note to the recruiter</Label>
                    <Textarea
                      id="note"
                      placeholder="Tell the recruiter why you're interested in this position..."
                      value={personalNote}
                      onChange={(e) => setPersonalNote(e.target.value)}
                      rows={3}
                      maxLength={500}
                      className="bg-gray-50 dark:bg-gray-900 text-black dark:text-white"
                    />
                    <p className="text-sm text-muted-foreground mt-1">
                      {personalNote.length}/500 characters
                    </p>
                  </div>
                </div>

                {/* Terms Agreement */}
                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="terms"
                    checked={agreeToTerms}
                    onCheckedChange={(checked) => setAgreeToTerms(checked as boolean)}
                  />
                  <div className="grid gap-1.5 leading-none">
                    <Label
                      htmlFor="terms"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      I agree to the terms and conditions
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      By submitting this application, you agree to our terms of service and privacy policy.
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={handleClose}
                    disabled={submitting}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={submitting || !agreeToTerms}
                    className="flex-1"
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Submit Application
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
} 