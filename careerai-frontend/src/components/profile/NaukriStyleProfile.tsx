import React, { useState, useEffect, useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import {
  EditIcon,
  PlusIcon,
  TrashIcon,
  StarIcon,
  MapPinIcon,
  MailIcon,
  PhoneIcon,
  BriefcaseIcon,
  GraduationCapIcon,
  AwardIcon,
  LinkIcon,
  DownloadIcon,
  EyeIcon,
  TrendingUpIcon,
  CalendarIcon,
  BuildingIcon,
  FileTextIcon,
  CheckCircleIcon,
} from "lucide-react";

interface Experience {
  id: string;
  title: string;
  company: string;
  duration: string;
  location: string;
  description: string;
  current: boolean;
}

interface Education {
  id: string;
  degree: string;
  institution: string;
  year: string;
  percentage: string;
}

interface Skill {
  id: string;
  name: string;
  level: number;
  endorsed: number;
}

interface ProfileData {
  name: string;
  title: string;
  location: string;
  email: string;
  phone: string;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: Skill[];
  profileViews: number;
  profileStrength: number;
  resumeUploaded: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  profilePhotoUrl?: string;
}

export default function NaukriStyleProfile() {
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const access = typeof window !== 'undefined' ? (localStorage.getItem('authToken') || localStorage.getItem('access')) : null;
  const [contactForm, setContactForm] = useState({
    email: "",
    phone: "",
  });
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    async function fetchProfile() {
      setLoading(true);
      setError(null);
      try {
        const authHeader = `Bearer ${access}`;
        console.log("[DEBUG] Authorization header:", authHeader);
        const res = await fetch("/api/accounts/seeker/profile/", {
          headers: { Authorization: authHeader },
        });
        const data = await res.json();
        console.log("[DEBUG] Parsed response:", data);
        if (data.detail && data.code) {
          throw new Error(data.detail);
        }
        let photoUrl = data.profile_photo;
        if (photoUrl && photoUrl.startsWith('/media/')) {
          photoUrl = `http://localhost:8000${photoUrl}`;
        }
        setProfileData({
          name: data.full_name || data.name || "",
          title: data.desired_job_title || data.title || "",
          location: data.location_preference || data.location || "",
          email: data.email || "",
          phone: data.phone || "",
          summary: data.professional_summary || data.summary || "",
          experience: Array.isArray(data.experience)
            ? data.experience.map((exp: any, i: number) => ({
                id: exp.id?.toString() || i.toString(),
                title: exp.title || "",
                company: exp.company || "",
                duration: exp.duration || "",
                location: exp.location || "",
                description: exp.description || "",
                current: exp.current || false,
              }))
            : [],
          education: Array.isArray(data.education)
            ? data.education.map((edu: any, i: number) => ({
                id: edu.id?.toString() || i.toString(),
                degree: edu.degree || "",
                institution: edu.institution || "",
                year: edu.year || "",
                percentage: edu.percentage || "",
              }))
            : [],
          skills: Array.isArray(data.skills)
            ? data.skills.map((skill: any, i: number) => ({
                id: skill.id?.toString() || i.toString(),
                name: skill.name || "",
                level: skill.level || 0,
                endorsed: skill.endorsed || 0,
              }))
            : [],
          profileViews: data.profile_views || 0,
          profileStrength: data.profile_strength || 0,
          resumeUploaded: !!data.resume,
          isEmailVerified: data.is_email_verified || false,
          isPhoneVerified: data.is_phone_verified || false,
          profilePhotoUrl: photoUrl,
        });
        setContactForm({
          email: data.email || "",
          phone: data.phone || "",
        });
      } catch (e: any) {
        setProfileData(null);
        setError(e.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [access]);

  const handleSave = (section: string, data: any) => {
    if (!profileData) return;
    setProfileData((prev) => prev ? ({
      ...prev,
      [section]: data,
    }) : null);
    setEditingSection(null);
    toast({
      title: "Profile Updated",
      description: `Your ${section} has been updated successfully.`,
    });
  };

  const addExperience = () => {
    const newExp: Experience = {
      id: Date.now().toString(),
      title: "",
      company: "",
      duration: "",
      location: "",
      description: "",
      current: false,
    };
    setProfileData((prev) => ({
      ...prev,
      experience: [newExp, ...prev.experience],
    }));
    setEditingSection(`experience-${newExp.id}`);
  };

  const addEducation = () => {
    const newEdu: Education = {
      id: Date.now().toString(),
      degree: "",
      institution: "",
      year: "",
      percentage: "",
    };
    setProfileData((prev) => ({
      ...prev,
      education: [newEdu, ...prev.education],
    }));
    setEditingSection(`education-${newEdu.id}`);
  };

  const getProfileCompletionTips = () => {
    const tips = [];
    if (!profileData.resumeUploaded) tips.push("Upload your resume");
    if (profileData.skills.length < 5) tips.push("Add more skills");
    if (profileData.experience.length < 2)
      tips.push("Add more work experience");
    if (!profileData.summary) tips.push("Write a professional summary");
    return tips;
  };

  async function handleContactSave() {
    try {
      const authHeader = `Bearer ${access}`;
      const res = await fetch("/api/accounts/seeker/profile/", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify({ phone: contactForm.phone }),
      });
      if (!res.ok) throw new Error("Failed to update contact info");
      setProfileData((prev) => prev ? { ...prev, phone: contactForm.phone } : prev);
      setEditingSection(null);
      toast({ title: "Contact Info Updated", description: "Your phone number has been updated." });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUploading(true);
    try {
      const formData = new FormData();
      formData.append("profile_photo", file);
      const authHeader = `Bearer ${access}`;
      const res = await fetch("/api/accounts/seeker/profile/", {
        method: "PATCH",
        headers: { Authorization: authHeader },
        body: formData,
      });
      if (!res.ok) throw new Error("Failed to upload profile photo");
      const data = await res.json();
      let photoUrl = data.profile_photo;
      if (photoUrl && photoUrl.startsWith('/media/')) {
        photoUrl = `http://localhost:8000${photoUrl}`;
      }
      setProfileData((prev) => prev ? { ...prev, profilePhotoUrl: photoUrl } : prev);
      setPhotoDialogOpen(false);
      toast({ title: "Profile Photo Updated", description: "Your profile photo has been updated." });
      window.dispatchEvent(new Event("profilePhotoUpdated"));
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setPhotoUploading(false);
    }
  }

  async function handleRemovePhoto() {
    setPhotoUploading(true);
    try {
      const authHeader = `Bearer ${access}`;
      const formData = new FormData();
      formData.append("profile_photo", ""); // Empty string signals removal
      const res = await fetch("/api/accounts/seeker/profile/", {
        method: "PATCH",
        headers: { Authorization: authHeader }, // Do NOT set Content-Type manually
        body: formData,
      });
      if (!res.ok) throw new Error("Failed to remove profile photo");
      setProfileData((prev) => prev ? { ...prev, profilePhotoUrl: undefined } : prev);
      setPhotoDialogOpen(false);
      toast({ title: "Profile Photo Removed", description: "Your profile photo has been removed." });
      window.dispatchEvent(new Event("profilePhotoUpdated"));
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setPhotoUploading(false);
    }
  }

  if (loading) return <div className="text-center py-10">Loading profile...</div>;
  if (error) return <div className="text-center py-10 text-red-500">{error}</div>;
  if (!profileData) return null;

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Overview */}
        <div className="lg:col-span-1 space-y-6">
          {/* Profile Card */}
          <Card>
            <CardContent className="p-6">
              <div className="text-center space-y-4">
                <div className="relative inline-block">
                  <Avatar className="w-24 h-24 mx-auto">
                    <AvatarImage
                      src={profileData.profilePhotoUrl}
                      alt={profileData.name}
                    />
                    <AvatarFallback className="text-2xl">
                      {profileData.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    variant="outline"
                    size="sm"
                    className="absolute -bottom-2 -right-2 rounded-full h-8 w-8 p-0"
                    onClick={() => setPhotoDialogOpen(true)}
                  >
                    <EditIcon className="h-4 w-4" />
                  </Button>
                  {/* Profile Photo Upload Dialog */}
                  <Dialog open={photoDialogOpen} onOpenChange={setPhotoDialogOpen}>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Change Profile Photo</DialogTitle>
                        <DialogDescription>Upload a new profile picture below or remove your current photo.</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <Input
                          type="file"
                          accept="image/*"
                          ref={fileInputRef}
                          onChange={handlePhotoUpload}
                          disabled={photoUploading}
                        />
                        <div className="flex gap-2 justify-end">
                          <Button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={photoUploading}
                          >
                            {photoUploading ? "Uploading..." : "Upload"}
                          </Button>
                          <Button
                            variant="destructive"
                            onClick={handleRemovePhoto}
                            disabled={photoUploading}
                          >
                            {photoUploading ? "Removing..." : "Remove Photo"}
                          </Button>
                          <Button variant="outline" onClick={() => setPhotoDialogOpen(false)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                <div>
                  <div className="flex items-center justify-center gap-2">
                    <h2 className="text-xl font-bold">{profileData.name}</h2>
                    {profileData.isEmailVerified && (
                      <CheckCircleIcon className="h-5 w-5 text-blue-500" />
                    )}
                  </div>
                  <p className="text-muted-foreground">{profileData.title}</p>
                  <div className="flex items-center justify-center gap-1 mt-2 text-sm text-muted-foreground">
                    <MapPinIcon className="h-4 w-4" />
                    {profileData.location}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="flex items-center justify-center gap-1">
                      <EyeIcon className="h-4 w-4 text-blue-600" />
                      <span className="font-semibold text-blue-600">
                        {profileData.profileViews}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Profile Views
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center justify-center gap-1">
                      <TrendingUpIcon className="h-4 w-4 text-green-600" />
                      <span className="font-semibold text-green-600">
                        {profileData.profileStrength}%
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Profile Strength
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Profile Strength Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUpIcon className="h-5 w-5 text-green-600" />
                Profile Strength
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Completion</span>
                  <span className="font-semibold">
                    {profileData.profileStrength}%
                  </span>
                </div>
                <Progress value={profileData.profileStrength} className="h-2" />
              </div>

              {getProfileCompletionTips().length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">
                    To improve your profile:
                  </h4>
                  {getProfileCompletionTips().map((tip, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                      {tip}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                <DownloadIcon className="h-4 w-4 mr-2" />
                Download Resume
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <FileTextIcon className="h-4 w-4 mr-2" />
                Update Resume
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <EyeIcon className="h-4 w-4 mr-2" />
                Preview Profile
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Profile Details */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="about" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="about">About</TabsTrigger>
              <TabsTrigger value="experience">Experience</TabsTrigger>
              <TabsTrigger value="education">Education</TabsTrigger>
              <TabsTrigger value="skills">Skills</TabsTrigger>
            </TabsList>

            <TabsContent value="about" className="space-y-6">
              {/* Contact Information */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <CardTitle>Contact Information</CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingSection("contact")}
                  >
                    <EditIcon className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <MailIcon className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{profileData.email}</p>
                        <div className="flex items-center gap-1">
                          <p className="text-sm text-muted-foreground">Email</p>
                          {profileData.isEmailVerified && (
                            <Badge variant="secondary" className="text-xs">
                              Verified
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <PhoneIcon className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{profileData.phone}</p>
                        <div className="flex items-center gap-1">
                          <p className="text-sm text-muted-foreground">
                            Mobile
                          </p>
                          {profileData.isPhoneVerified && (
                            <Badge variant="secondary" className="text-xs">
                              Verified
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Edit Contact Dialog */}
                  <Dialog open={editingSection === "contact"} onOpenChange={() => setEditingSection(null)}>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit Contact Information</DialogTitle>
                        <DialogDescription>Update your phone number below.</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="phone">Mobile Number</Label>
                          <Input
                            id="phone"
                            type="text"
                            value={contactForm.phone}
                            onChange={(e) => setContactForm((prev) => ({ ...prev, phone: e.target.value }))}
                            placeholder="Enter your mobile number"
                          />
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button onClick={handleContactSave}>Save</Button>
                          <Button variant="outline" onClick={() => setEditingSection(null)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>

              {/* Professional Summary */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <CardTitle>Professional Summary</CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingSection("summary")}
                  >
                    <EditIcon className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                </CardHeader>
                <CardContent>
                  {editingSection === "summary" ? (
                    <div className="space-y-4">
                      <Textarea
                        value={profileData.summary}
                        onChange={(e) =>
                          setProfileData((prev) => ({
                            ...prev,
                            summary: e.target.value,
                          }))
                        }
                        placeholder="Write a brief summary about your professional background..."
                        rows={5}
                      />
                      <div className="flex gap-2">
                        <Button
                          onClick={() =>
                            handleSave("summary", profileData.summary)
                          }
                        >
                          Save
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setEditingSection(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground leading-relaxed">
                      {profileData.summary ||
                        "Add a professional summary to highlight your career achievements and goals."}
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="experience" className="space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <CardTitle>Work Experience</CardTitle>
                  <Button onClick={addExperience}>
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Add Experience
                  </Button>
                </CardHeader>
                <CardContent className="space-y-6">
                  {profileData.experience.map((exp) => (
                    <div
                      key={exp.id}
                      className="border-l-2 border-blue-200 pl-4 space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{exp.title}</h3>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <BuildingIcon className="h-4 w-4" />
                            <span>{exp.company}</span>
                            {exp.current && (
                              <Badge variant="secondary" className="text-xs">
                                Current
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <CalendarIcon className="h-4 w-4" />
                              {exp.duration}
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPinIcon className="h-4 w-4" />
                              {exp.location}
                            </div>
                          </div>
                          <p className="mt-2 text-muted-foreground">
                            {exp.description}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setEditingSection(`experience-${exp.id}`)
                            }
                          >
                            <EditIcon className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <TrashIcon className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="education" className="space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <CardTitle>Education</CardTitle>
                  <Button onClick={addEducation}>
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Add Education
                  </Button>
                </CardHeader>
                <CardContent className="space-y-6">
                  {profileData.education.map((edu) => (
                    <div
                      key={edu.id}
                      className="border-l-2 border-green-200 pl-4 space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">
                            {edu.degree}
                          </h3>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <GraduationCapIcon className="h-4 w-4" />
                            <span>{edu.institution}</span>
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                            <span>Year: {edu.year}</span>
                            <span>Score: {edu.percentage}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setEditingSection(`education-${edu.id}`)
                            }
                          >
                            <EditIcon className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <TrashIcon className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="skills" className="space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <CardTitle>Skills & Endorsements</CardTitle>
                  <Button>
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Add Skill
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {profileData.skills.map((skill) => (
                    <div key={skill.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="font-medium">{skill.name}</span>
                          <Badge variant="outline" className="text-xs">
                            {skill.endorsed} endorsements
                          </Badge>
                        </div>
                        <Button variant="outline" size="sm">
                          <EditIcon className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>Proficiency</span>
                          <span>{skill.level}%</span>
                        </div>
                        <Progress value={skill.level} className="h-2" />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
