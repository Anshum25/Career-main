import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DownloadIcon, FilterIcon } from "lucide-react";
import MessageCenter from '@/components/messaging/MessageCenter';

const statusColors = {
  shortlisted: "bg-green-600 text-white",
  interview: "bg-blue-600 text-white",
  rejected: "bg-red-600 text-white",
  applied: "bg-gray-500 text-white",
  hired: "bg-purple-600 text-white",
};

export default function Applicants() {
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get("job");
  const [applicants, setApplicants] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [showChat, setShowChat] = useState(false);

  const handleViewDetails = (applicant) => {
    setSelectedApplicant(applicant);
    setIsDetailsOpen(true);
  };

  const updateApplicationStatus = async (applicant, status) => {
    setActionLoading(true);
    try {
      const token =
        localStorage.getItem("authToken") ||
        localStorage.getItem("access") ||
        localStorage.getItem("token");
      const res = await fetch(`/api/accounts/job-applications/${applicant.id}/status/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Failed to update status");
        setActionLoading(false);
        return;
      }
      // Optionally update local state or refetch applicants
      setSelectedApplicant({ ...applicant, status });
      setApplicants((prev) => prev.map((a) => a.id === applicant.id ? { ...a, status } : a));
      setActionLoading(false);
      alert(`Status updated to ${status}`);
    } catch (err) {
      alert("Error updating status");
      setActionLoading(false);
    }
  };

  const handleShortlist = (applicant) => updateApplicationStatus(applicant, "shortlisted");
  const handleReject = (applicant) => updateApplicationStatus(applicant, "rejected");
  const handleAccept = (applicant) => updateApplicationStatus(applicant, "interview");

  useEffect(() => {
    const fetchApplicants = async () => {
      setLoading(true);
      const token =
        localStorage.getItem("authToken") ||
        localStorage.getItem("access") ||
        localStorage.getItem("token");
      let url = jobId
        ? `/api/accounts/jobs/${jobId}/applicants/`
        : "/api/accounts/applicants/";
      const res = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      setApplicants(data);
      setLoading(false);
    };
    fetchApplicants();
  }, [jobId]);

  const filtered = applicants.filter((a) => {
    const matchesSearch =
      a.seeker_name?.toLowerCase().includes(search.toLowerCase()) ||
      a.seeker_email?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-6xl mx-auto py-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-2">Applicants</h1>
      <p className="text-muted-foreground mb-6">
        Review and manage candidate applications
      </p>
      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        <Input
          placeholder="Search candidates..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:w-64"
        />
        <label htmlFor="statusFilter" className="sr-only">Filter by status</label>
        <select
          id="statusFilter"
          className="border rounded px-3 py-2 text-sm"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          title="Filter by status"
        >
          <option value="all">All Status</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="interview">Interview</option>
          <option value="rejected">Rejected</option>
          <option value="applied">Applied</option>
          <option value="hired">Hired</option>
        </select>
        <Button variant="outline" className="ml-auto flex items-center gap-2">
          <DownloadIcon className="w-4 h-4" /> Export
        </Button>
        <Button variant="outline" className="flex items-center gap-2">
          <FilterIcon className="w-4 h-4" /> Filter
        </Button>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Candidate</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Applied</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4}>Loading...</TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4}>No applicants found.</TableCell>
              </TableRow>
            ) : (
              filtered.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>
                          {a.seeker_name
                            ?.split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{a.seeker_name}</div>
                        <div className="text-xs text-muted-foreground">
                          {a.seeker_email}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${statusColors[a.status] || "bg-gray-400 text-white"}`}
                    >
                      {a.status.charAt(0).toUpperCase() + a.status.slice(1)}
                    </span>
                  </TableCell>
                  <TableCell>
                    {a.applied_at
                      ? new Date(a.applied_at).toLocaleDateString()
                      : "-"}
                  </TableCell>
                  <TableCell>
                    {/* Actions: Download resume, message, etc. */}
                    <Button variant="ghost" size="sm">
                      <DownloadIcon className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewDetails(a)}
                      className="ml-2"
                    >
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {isDetailsOpen && selectedApplicant && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-8 max-w-lg w-full relative">
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
              onClick={() => setIsDetailsOpen(false)}
            >
              ×
            </button>
            <h2 className="text-xl font-bold mb-4">Applicant Details</h2>
            <div className="space-y-2">
              <div><b>Name:</b> {selectedApplicant.seeker_name}</div>
              <div><b>Email:</b> {selectedApplicant.seeker_email}</div>
              <div><b>Applied Date:</b> {selectedApplicant.applied_at ? new Date(selectedApplicant.applied_at).toLocaleDateString() : '-'}</div>
              <div><b>Status:</b> {selectedApplicant.status}</div>
              <div><b>Resume:</b> {selectedApplicant.resume_url ? (<a href={selectedApplicant.resume_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Download</a>) : 'N/A'}</div>
              <div><b>Cover Letter:</b> {selectedApplicant.cover_letter || 'N/A'}</div>
              <div><b>Experience:</b> {selectedApplicant.experience || 'N/A'}</div>
              <div><b>Skills:</b> {selectedApplicant.skills ? selectedApplicant.skills.join(', ') : 'N/A'}</div>
              <div><b>Education:</b> {selectedApplicant.education || 'N/A'}</div>
              <div><b>Contact Info:</b> {selectedApplicant.contact_info || 'N/A'}</div>
              <div><b>Portfolio:</b> {selectedApplicant.portfolio ? (<a href={selectedApplicant.portfolio} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">View</a>) : 'N/A'}</div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => handleShortlist(selectedApplicant)} disabled={actionLoading}>Shortlist</Button>
              <Button variant="destructive" onClick={() => handleReject(selectedApplicant)} disabled={actionLoading}>Reject</Button>
              <Button variant="default" onClick={() => handleAccept(selectedApplicant)} disabled={actionLoading}>Accept</Button>
              {selectedApplicant.status === 'interview' && (
                <Button variant="secondary" onClick={() => setShowChat(true)}>
                  Open Chat
                </Button>
              )}
            </div>
            {showChat && (
              <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg shadow-lg p-4 max-w-2xl w-full relative">
                  <button
                    className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
                    onClick={() => setShowChat(false)}
                  >
                    ×
                  </button>
                  <MessageCenter />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
} 