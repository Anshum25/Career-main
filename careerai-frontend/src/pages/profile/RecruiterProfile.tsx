import React, { useState, useRef, useEffect } from "react";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BuildingIcon } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const industryOptions = [
  "Technology", "Healthcare", "Finance", "Education"
];
const sizeOptions = [
  "1-10 employees", "11-50 employees", "51-200 employees", "201-1000 employees", "1000+ employees"
];

interface RecruiterProfileData {
  company_name: string;
  company_logo?: string;
  company_website: string;
  industry: string;
  company_size: string;
  company_location: string;
  company_description: string;
  contact_email?: string;
  contact_phone?: string;
  profile_strength: number;
}

const defaultProfile: RecruiterProfileData = {
  company_name: "",
  company_logo: "",
  company_website: "",
  industry: "",
  company_size: "",
  company_location: "",
  company_description: "",
  contact_email: "",
  contact_phone: "",
  profile_strength: 0,
};

const RecruiterProfile: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<RecruiterProfileData>(defaultProfile);
  const [form, setForm] = useState<any>(defaultProfile);
  const [editInfo, setEditInfo] = useState(false);
  const [editContact, setEditContact] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Fetch recruiter profile and user info on mount
  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      const access = localStorage.getItem('authToken') || localStorage.getItem('access');
      try {
        const res = await fetch("/api/accounts/recruiter/profile/", {
          headers: { Authorization: `Bearer ${access}` },
        });
        if (!res.ok) throw new Error("Failed to fetch profile");
        const data = await res.json();
        setProfile({
          ...data,
          profile_strength: 85, // TODO: calculate real value if available
        });
        setForm({
          ...data,
          profile_strength: 85,
        });
      } catch (e) {
        // fallback to default
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (field: string, value: string) => {
    setForm({ ...form, [field]: value });
  };

  const handleSaveInfo = async () => {
    const access = localStorage.getItem('authToken') || localStorage.getItem('access');
    try {
      const res = await fetch("/api/accounts/recruiter/profile/", {
        method: "PATCH",
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${access}`,
        },
        body: JSON.stringify({
          company_name: form.company_name,
          company_website: form.company_website,
          industry: form.industry,
          company_size: form.company_size,
          company_location: form.company_location,
          company_description: form.company_description,
        }),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      const data = await res.json();
      setProfile((prev) => ({ ...prev, ...data }));
      setEditInfo(false);
    } catch (e) {
      // handle error
    }
  };

  const handleSaveContact = async () => {
    const access = localStorage.getItem('authToken') || localStorage.getItem('access');
    try {
      const res = await fetch("/api/accounts/recruiter/profile/", {
        method: "PATCH",
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${access}`,
        },
        body: JSON.stringify({
          contact_email: form.contact_email,
          contact_phone: form.contact_phone,
        }),
      });
      if (!res.ok) throw new Error("Failed to update contact info");
      const data = await res.json();
      setProfile((prev) => ({ ...prev, ...data }));
      setEditContact(false);
    } catch (e) {
      // handle error
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoUploading(true);
    const access = localStorage.getItem('authToken') || localStorage.getItem('access');
    try {
      const formData = new FormData();
      formData.append('company_logo', file);
      const res = await fetch("/api/accounts/recruiter/profile/", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${access}`,
        },
        body: formData,
      });
      if (!res.ok) throw new Error("Failed to upload logo");
      const data = await res.json();
      setProfile((prev) => ({ ...prev, company_logo: data.company_logo }));
    } catch (e) {
      // handle error
    } finally {
      setLogoUploading(false);
    }
  };

  if (loading) return <div className="text-center py-12">Loading...</div>;

  return (
    <div className="container mx-auto py-8 max-w-6xl">
      <h1 className="text-3xl font-bold mb-2">Company Profile</h1>
      <p className="text-muted-foreground mb-8">Manage your company information and branding</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="md:col-span-2 space-y-8">
          {/* Company Information Card */}
          <Card>
            <CardHeader>
              <CardTitle>Company Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Profile header inside card */}
              <div className="mb-4">
                <div className="text-xl font-bold">{profile.company_name || user?.username || 'Recruiter'}</div>
                {user?.email && (
                  <div className="text-muted-foreground text-sm">{user.email}</div>
                )}
                {user?.username && (
                  <div className="text-muted-foreground text-xs">Username: {user.username}</div>
                )}
              </div>
              {editInfo ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="company_name">Company Name</Label>
                      <Input id="company_name" name="company_name" value={form.company_name} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company_website">Website</Label>
                      <Input id="company_website" name="company_website" value={form.company_website} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="industry">Industry</Label>
                      <Select value={form.industry} onValueChange={(v) => handleSelectChange("industry", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select industry" />
                        </SelectTrigger>
                        <SelectContent>
                          {industryOptions.map((opt) => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company_size">Company Size</Label>
                      <Select value={form.company_size} onValueChange={(v) => handleSelectChange("company_size", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select size" />
                        </SelectTrigger>
                        <SelectContent>
                          {sizeOptions.map((opt) => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <Label htmlFor="company_location">Location</Label>
                      <Input id="company_location" name="company_location" value={form.company_location} onChange={handleChange} />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <Label htmlFor="company_description">Company Description</Label>
                      <Textarea id="company_description" name="company_description" value={form.company_description} onChange={handleChange} rows={4} />
                    </div>
                  </div>
                  <Button className="mt-4" onClick={handleSaveInfo}>Save Changes</Button>
                </>
              ) : (
                <div className="space-y-2">
                  <div><b>Website:</b> <a href={profile.company_website} target="_blank" rel="noopener noreferrer">{profile.company_website}</a></div>
                  <div><b>Industry:</b> {profile.industry}</div>
                  <div><b>Company Size:</b> {profile.company_size}</div>
                  <div><b>Location:</b> {profile.company_location}</div>
                  <div><b>Description:</b> {profile.company_description}</div>
                  <Button className="mt-4" onClick={() => setEditInfo(true)}>Edit</Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Contact Information Card */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {editContact ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contact_email">Contact Email</Label>
                    <Input id="contact_email" name="contact_email" value={form.contact_email} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact_phone">Phone Number</Label>
                    <Input id="contact_phone" name="contact_phone" value={form.contact_phone} onChange={handleChange} />
                  </div>
                  <Button className="mt-4" onClick={handleSaveContact}>Update Contact Info</Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><b>Contact Email:</b> <a href={`mailto:${profile.contact_email}`}>{profile.contact_email}</a></div>
                  <div><b>Phone Number:</b> {profile.contact_phone}</div>
                  <Button className="mt-4" onClick={() => setEditContact(true)}>Edit</Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-8">
          {/* Company Logo Card */}
          <Card>
            <CardHeader>
              <CardTitle>Company Logo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-300 rounded-lg">
                <Avatar className="h-20 w-20 mb-2">
                  {profile.company_logo ? (
                    <AvatarImage src={profile.company_logo} alt={profile.company_name} />
                  ) : (
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-2xl">
                      {profile.company_name?.charAt(0).toUpperCase() || user?.username?.charAt(0).toUpperCase() || 'R'}
                    </AvatarFallback>
                  )}
                </Avatar>
                <div className="text-center">
                  <span className="text-muted-foreground text-xs">Upload logo</span>
                </div>
              </div>
              <Button variant="outline" className="w-full" onClick={() => fileInputRef.current?.click()} disabled={logoUploading}>
                {logoUploading ? "Uploading..." : "Upload New Logo"}
              </Button>
              <Input type="file" accept="image/*" ref={fileInputRef} className="hidden" onChange={handleLogoUpload} disabled={logoUploading} />
            </CardContent>
          </Card>

          {/* Profile Completion Card */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Completion</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span>Profile Completeness</span>
                <span>{profile.profile_strength}%</span>
              </div>
              <Progress value={profile.profile_strength} className="h-2" />
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-green-500 inline-block"></span>
                  <span>Company information</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-green-500 inline-block"></span>
                  <span>Contact details</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-green-500 inline-block"></span>
                  <span>Company logo</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RecruiterProfile; 