import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { AuthProvider } from "@/hooks/useAuth";

// Layout Components
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

// Pages
import ModernHomePage from "@/pages/ModernHomePage";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import JobSeekerDashboard from "@/pages/dashboard/JobSeekerDashboard";
import RecruiterDashboard from "@/pages/dashboard/RecruiterDashboard";
import AdminDashboard from "@/pages/dashboard/AdminDashboard";
import JobSearch from "@/pages/jobs/JobSearch";
import JobDetails from "@/pages/jobs/JobDetails";
import JobPost from "@/pages/jobs/JobPost";
import ProfileSetup from "@/pages/profile/ProfileSetup";
import ResumeBuilder from "@/pages/profile/ResumeBuilder";
import ApplicationTracker from "@/pages/applications/ApplicationTracker";
import MessageCenter from "@/components/messaging/MessageCenter";
import ResumeAnalyzer from "@/pages/tools/ResumeAnalyzer";
import SavedJobs from "@/components/jobs/SavedJobs";
import NotificationPage from "@/components/notifications/NotificationCenter";
import InterviewPrepBot from "@/components/interview/InterviewPrepBot";
import CareerPathVisualizer from "@/components/career/CareerPathVisualizer";
import JobTinder from "@/components/matching/JobTinder";
import ComprehensiveAdminDashboard from "@/components/admin/AdminDashboard";
import NaukriStyleAuth from "@/components/auth/NaukriStyleAuth";
import NaukriStyleProfile from "@/components/profile/NaukriStyleProfile";
import JobAlerts from "@/components/features/JobAlerts";
import CompanyProfiles from "@/components/features/CompanyProfiles";
import SmartCareerPathBuilder from "@/components/ai/SmartCareerPathBuilder";
import LiveResumeScorer from "@/components/ai/LiveResumeScorer";
import VoiceVideoInterview from "@/components/ai/VoiceVideoInterview";
import RealTimeSkillMatcher from "@/components/ai/RealTimeSkillMatcher";
import OneClickAutoApply from "@/components/automation/OneClickAutoApply";
import GamifiedJobHunt from "@/components/gamification/GamifiedJobHunt";
import JobSeekerForums from "@/components/community/JobSeekerForums";
import PersonalityCareerTest from "@/components/assessment/PersonalityCareerTest";
import JobJournal from "@/components/productivity/JobJournal";
import FeatureHub from "@/components/navigation/FeatureHub";
import NotFound from "@/pages/NotFound";
import RecruiterProfile from "@/pages/profile/RecruiterProfile";
import Applicants from "@/pages/dashboard/Applicants";

import "./App.css";

function App() {
  return (
    <ThemeProvider defaultTheme="system">
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-background text-foreground w-full">
            <Navbar />
            <main className="w-full">
              <Routes>
                <Route path="/" element={<ModernHomePage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/dashboard/seeker"
                  element={<JobSeekerDashboard />}
                />
                <Route
                  path="/dashboard/recruiter"
                  element={<RecruiterDashboard />}
                />
                <Route path="/dashboard/admin" element={<AdminDashboard />} />
                <Route path="/dashboard/applicants" element={<Applicants />} />
                <Route path="/jobs" element={<JobSearch />} />
                <Route path="/jobs/post" element={<JobPost />} />
                <Route path="/jobs/:id" element={<JobDetails />} />
                <Route path="/applications" element={<ApplicationTracker />} />
                <Route path="/messages" element={<MessageCenter />} />
                <Route path="/profile/setup" element={<ProfileSetup />} />
                <Route
                  path="/profile/naukri"
                  element={<NaukriStyleProfile />}
                />
                <Route path="/profile/recruiter" element={<RecruiterProfile />} />
                <Route path="/resume/builder" element={<ResumeBuilder />} />
                <Route path="/resume/analyzer" element={<ResumeAnalyzer />} />
                <Route path="/saved-jobs" element={<SavedJobs />} />
                <Route path="/notifications" element={<NotificationPage />} />
                <Route path="/interview-prep" element={<InterviewPrepBot />} />
                <Route path="/career-path" element={<CareerPathVisualizer />} />
                <Route path="/find-my-match" element={<JobTinder />} />
                <Route
                  path="/admin/dashboard"
                  element={<ComprehensiveAdminDashboard />}
                />
                <Route path="/auth/naukri" element={<NaukriStyleAuth />} />
                <Route path="/job-alerts" element={<JobAlerts />} />
                <Route path="/companies" element={<CompanyProfiles />} />

                {/* AI Features */}
                <Route
                  path="/ai/career-builder"
                  element={<SmartCareerPathBuilder />}
                />
                <Route
                  path="/ai/resume-scorer"
                  element={<LiveResumeScorer />}
                />
                <Route
                  path="/ai/voice-interview"
                  element={<VoiceVideoInterview />}
                />
                <Route
                  path="/ai/skill-matcher"
                  element={<RealTimeSkillMatcher />}
                />

                {/* Automation & Tools */}
                <Route path="/auto-apply" element={<OneClickAutoApply />} />
                <Route path="/tools/job-journal" element={<JobJournal />} />

                {/* Community & Engagement */}
                <Route path="/gamification" element={<GamifiedJobHunt />} />
                <Route path="/community/forums" element={<JobSeekerForums />} />
                <Route
                  path="/assessment/personality"
                  element={<PersonalityCareerTest />}
                />

                {/* Navigation */}
                <Route path="/features" element={<FeatureHub />} />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
          </div>
          <Toaster />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
