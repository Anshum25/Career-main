import React, { createContext, useContext, useState, useEffect } from "react";
import { User, UserRole } from "@/lib/types";

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, role?: UserRole) => Promise<void>;
  register: (
    email: string,
    password: string,
    username: string,
    role: UserRole,
    phone?: string,
    fullName?: string,
    education?: string,
    location?: string,
    skills?: string,
    employmentType?: string,
    linkedinUrl?: string,
    portfolioWebsite?: string,
    githubUrl?: string,
    languages?: string,
    desiredJobTitle?: string,
    experienceLevel?: string,
    companyName?: string,
    companyWebsite?: string,
    companyDescription?: string,
    companySize?: string,
    industry?: string,
  ) => Promise<void>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem("user");
    const userType = localStorage.getItem("user_type");
    if (savedUser && userType) {
      const parsedUser = JSON.parse(savedUser);
      setUser({ ...parsedUser, role: userType });
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string, role?: UserRole) => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/api/accounts/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email, 
          password,
          role,
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Login failed");
      }
      const data = await response.json();
      const backendRole = data.user?.role || data.user?.user_type;
      setUser({ ...data.user, role: backendRole });
      localStorage.setItem("user", JSON.stringify({ ...data.user, role: backendRole }));
      localStorage.setItem("access", data.access);
      localStorage.setItem("authToken", data.access);
      localStorage.setItem("refresh", data.refresh);
      localStorage.setItem("user_type", backendRole);
    } finally {
      setLoading(false);
    }
  };

  const register = async (
    email: string,
    password: string,
    username: string,
    role: UserRole,
    phone?: string,
    fullName?: string,
    education?: string,
    location?: string,
    skills?: string,
    employmentType?: string,
    linkedinUrl?: string,
    portfolioWebsite?: string,
    githubUrl?: string,
    languages?: string,
    desiredJobTitle?: string,
    experienceLevel?: string,
    companyName?: string,
    companyWebsite?: string,
    companyDescription?: string,
    companySize?: string,
    industry?: string,
  ) => {
    setLoading(true);
    try {
      const normalizedRole = role === "recruiter" ? "recruiter" : "job_seeker";
      let payload: any = {
        email,
        password,
        username,
        role: normalizedRole,
      };
      if (normalizedRole === "job_seeker") {
        payload.seeker_profile = {
          full_name: fullName || "",
          resume: null, // File upload not handled here
          desired_job_title: desiredJobTitle || "",
          experience_level: experienceLevel || "",
          education: education || "",
          location_preference: location || "",
          employment_type: employmentType || "",
          skills: (skills || "").split(",").map(s => ({ name: s.trim() })).filter(s => s.name),
          linkedin_url: linkedinUrl || "",
          portfolio_website: portfolioWebsite || "",
          github_url: githubUrl || "",
          languages_known: languages || "",
        };
      } else if (normalizedRole === "recruiter") {
        payload.recruiter_profile = {
          full_name: fullName || "",
          phone: phone || "",
          company_name: companyName || "",
          company_website: companyWebsite || "",
          company_description: companyDescription || "",
          company_size: companySize || "",
          industry: industry || "",
          company_location: location || "",
        };
      }
      const response = await fetch("http://localhost:8000/api/accounts/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        let errorMsg = "Registration failed";
        try {
          const errorData = await response.json();
          // Try to extract the first error message from any field
          if (typeof errorData === "object" && errorData !== null) {
            const firstKey = Object.keys(errorData)[0];
            const firstError = errorData[firstKey];
            if (typeof firstError === "string") {
              errorMsg = firstError;
            } else if (Array.isArray(firstError) && firstError.length > 0) {
              errorMsg = firstError[0];
            } else if (typeof firstError === "object") {
              // Nested error (e.g., {password: {message}})
              const nestedKey = Object.keys(firstError)[0];
              errorMsg = firstError[nestedKey];
            }
          }
        } catch (e) {
          errorMsg = "Registration failed. Please try again.";
        }
        throw new Error(errorMsg);
      }
      const data = await response.json();
      const backendRole = data.user?.role || data.user?.user_type || normalizedRole;
      setUser({ ...data.user, role: backendRole });
      localStorage.setItem("user", JSON.stringify({ ...data.user, role: backendRole }));
      localStorage.setItem("user_type", backendRole);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("user_type");
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
