import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LayoutDashboard,
  Building2,
  Users,
  LogOut,
  Search,
  Eye,
  Menu,
  X,
  MessageSquare,
  Phone,
  Mail,
  Calendar,
} from "lucide-react";
import { API } from "@/App";
import axios from "axios";
import { toast } from "sonner";
import { format } from "date-fns";

export const AdminLeads = () => {
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [newNote, setNewNote] = useState("");

  useEffect(() => {
    checkAuth();
  }, [statusFilter, sourceFilter]);

  const checkAuth = async () => {
    const token = localStorage.getItem("propz_admin_token");
    if (!token) {
      navigate("/admin/login");
      return;
    }

    try {
      await axios.get(`${API}/admin/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchLeads();
    } catch (error) {
      localStorage.removeItem("propz_admin_token");
      navigate("/admin/login");
    }
  };

  const fetchLeads = async () => {
    try {
      const token = localStorage.getItem("propz_admin_token");
      const params = new URLSearchParams();
      if (statusFilter) params.append("status", statusFilter);
      if (sourceFilter) params.append("source", sourceFilter);

      const response = await axios.get(`${API}/admin/leads?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLeads(response.data.leads || []);
    } catch (error) {
      toast.error("Failed to load leads");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (leadId, status) => {
    try {
      const token = localStorage.getItem("propz_admin_token");
      await axios.put(
        `${API}/admin/leads/${leadId}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Status updated");
      fetchLeads();
      if (selectedLead?.lead_id === leadId) {
        setSelectedLead({ ...selectedLead, status });
      }
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim() || !selectedLead) return;

    try {
      const token = localStorage.getItem("propz_admin_token");
      await axios.post(
        `${API}/admin/leads/${selectedLead.lead_id}/notes`,
        { text: newNote },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Note added");
      setNewNote("");
      fetchLeads();
    } catch (error) {
      toast.error("Failed to add note");
    }
  };

  const filteredLeads = leads.filter(
    (l) =>
      l.name?.toLowerCase().includes(search.toLowerCase()) ||
      l.phone?.includes(search) ||
      l.email?.toLowerCase().includes(search.toLowerCase()) ||
      l.project_name?.toLowerCase().includes(search.toLowerCase())
  );

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Projects", href: "/admin/projects", icon: Building2 },
    { label: "Leads", href: "/admin/leads", icon: Users, active: true },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "new":
        return "bg-blue-100 text-blue-700";
      case "contacted":
        return "bg-amber-100 text-amber-700";
      case "qualified":
        return "bg-purple-100 text-purple-700";
      case "converted":
        return "bg-green-100 text-green-700";
      case "lost":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getSourceIcon = (source) => {
    switch (source) {
      case "whatsapp":
        return MessageSquare;
      case "site_visit":
        return Calendar;
      case "form":
        return Mail;
      default:
        return Phone;
    }
  };

  return (
    <div className="min-h-screen bg-propz-beige" data-testid="admin-leads-page">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-propz-charcoal transform transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6">
            <Link to="/admin" className="flex items-center gap-2">
              <span className="text-2xl font-display font-bold text-white">
                Propz
              </span>
              <Badge className="bg-propz-maroon text-white text-xs">Admin</Badge>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white/60 hover:text-white"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <nav className="flex-1 px-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-body text-sm transition-colors ${
                  item.active
                    ? "bg-propz-maroon text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-white/10">
            <Button
              variant="ghost"
              onClick={() => {
                localStorage.removeItem("propz_admin_token");
                navigate("/admin/login");
              }}
              className="w-full text-white/60 hover:text-white hover:bg-white/5"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-40 bg-propz-cream border-b border-propz-beige">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-propz-charcoal"
              >
                <Menu className="h-6 w-6" />
              </button>
              <h1 className="font-display text-xl font-bold text-propz-charcoal">
                Leads CRM
              </h1>
            </div>
          </div>
        </header>

        <main className="p-6">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-propz-charcoal/50" />
              <Input
                type="text"
                placeholder="Search leads..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-12 pl-12 bg-white font-body"
                data-testid="leads-search"
              />
            </div>

            <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val === "all" ? "" : val)}>
              <SelectTrigger className="w-40 h-12 bg-white" data-testid="status-filter">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="contacted">Contacted</SelectItem>
                <SelectItem value="qualified">Qualified</SelectItem>
                <SelectItem value="converted">Converted</SelectItem>
                <SelectItem value="lost">Lost</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sourceFilter} onValueChange={(val) => setSourceFilter(val === "all" ? "" : val)}>
              <SelectTrigger className="w-40 h-12 bg-white" data-testid="source-filter">
                <SelectValue placeholder="All Sources" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                <SelectItem value="site_visit">Site Visit</SelectItem>
                <SelectItem value="form">Form</SelectItem>
              </SelectContent>
            </Select>

            <Badge className="bg-propz-maroon/10 text-propz-maroon font-body">
              {filteredLeads.length} leads
            </Badge>
          </div>

          {/* Table */}
          <Card className="card-luxury overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-propz-beige/50">
                    <TableHead className="font-body font-semibold">Lead</TableHead>
                    <TableHead className="font-body font-semibold">Project</TableHead>
                    <TableHead className="font-body font-semibold">Source</TableHead>
                    <TableHead className="font-body font-semibold">Status</TableHead>
                    <TableHead className="font-body font-semibold">Date</TableHead>
                    <TableHead className="font-body font-semibold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <div className="animate-pulse font-body text-propz-charcoal/60">
                          Loading...
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : filteredLeads.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <p className="font-body text-propz-charcoal/60">No leads found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredLeads.map((lead) => {
                      const SourceIcon = getSourceIcon(lead.source);
                      return (
                        <TableRow key={lead.lead_id}>
                          <TableCell>
                            <div>
                              <p className="font-body font-medium text-propz-charcoal">
                                {lead.name || "Unknown"}
                              </p>
                              <p className="font-body text-sm text-propz-charcoal/60">
                                {lead.phone || lead.email || "No contact"}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="font-body text-propz-charcoal/70">
                            {lead.project_name || "General"}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <SourceIcon className="h-4 w-4 text-propz-charcoal/60" />
                              <span className="font-body text-propz-charcoal/70 capitalize">
                                {lead.source?.replace("_", " ")}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Select
                              value={lead.status}
                              onValueChange={(value) => handleUpdateStatus(lead.lead_id, value)}
                            >
                              <SelectTrigger className="w-32 h-8 border-none">
                                <Badge className={getStatusColor(lead.status)}>
                                  {lead.status}
                                </Badge>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="new">New</SelectItem>
                                <SelectItem value="contacted">Contacted</SelectItem>
                                <SelectItem value="qualified">Qualified</SelectItem>
                                <SelectItem value="converted">Converted</SelectItem>
                                <SelectItem value="lost">Lost</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="font-body text-propz-charcoal/70">
                            {lead.created_at
                              ? format(new Date(lead.created_at), "MMM d, yyyy")
                              : "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedLead(lead);
                                setDetailModalOpen(true);
                              }}
                              data-testid={`view-lead-${lead.lead_id}`}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Details
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </main>
      </div>

      {/* Lead Detail Modal */}
      <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
        <DialogContent className="max-w-lg bg-propz-cream" data-testid="lead-detail-modal">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Lead Details</DialogTitle>
          </DialogHeader>

          {selectedLead && (
            <div className="space-y-6 mt-4">
              {/* Lead Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-propz-beige/50 rounded-xl">
                  <p className="font-body text-sm text-propz-charcoal/60 mb-1">Name</p>
                  <p className="font-body font-medium text-propz-charcoal">
                    {selectedLead.name || "Not provided"}
                  </p>
                </div>
                <div className="p-4 bg-propz-beige/50 rounded-xl">
                  <p className="font-body text-sm text-propz-charcoal/60 mb-1">Phone</p>
                  <p className="font-body font-medium text-propz-charcoal">
                    {selectedLead.phone || "Not provided"}
                  </p>
                </div>
                <div className="p-4 bg-propz-beige/50 rounded-xl">
                  <p className="font-body text-sm text-propz-charcoal/60 mb-1">Email</p>
                  <p className="font-body font-medium text-propz-charcoal">
                    {selectedLead.email || "Not provided"}
                  </p>
                </div>
                <div className="p-4 bg-propz-beige/50 rounded-xl">
                  <p className="font-body text-sm text-propz-charcoal/60 mb-1">Source</p>
                  <p className="font-body font-medium text-propz-charcoal capitalize">
                    {selectedLead.source?.replace("_", " ")}
                  </p>
                </div>
              </div>

              {selectedLead.project_name && (
                <div className="p-4 bg-propz-maroon/10 rounded-xl">
                  <p className="font-body text-sm text-propz-maroon/70 mb-1">
                    Interested In
                  </p>
                  <p className="font-body font-medium text-propz-maroon">
                    {selectedLead.project_name}
                  </p>
                </div>
              )}

              {/* Status */}
              <div>
                <label className="font-body text-sm font-medium text-propz-charcoal mb-2 block">
                  Status
                </label>
                <Select
                  value={selectedLead.status}
                  onValueChange={(value) => handleUpdateStatus(selectedLead.lead_id, value)}
                >
                  <SelectTrigger className="h-12 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="qualified">Qualified</SelectItem>
                    <SelectItem value="converted">Converted</SelectItem>
                    <SelectItem value="lost">Lost</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Notes */}
              <div>
                <label className="font-body text-sm font-medium text-propz-charcoal mb-2 block">
                  Notes
                </label>
                <div className="space-y-3 max-h-40 overflow-y-auto mb-4">
                  {selectedLead.notes?.length > 0 ? (
                    selectedLead.notes.map((note, idx) => (
                      <div key={idx} className="p-3 bg-propz-beige/50 rounded-xl">
                        <p className="font-body text-sm text-propz-charcoal">
                          {note.text}
                        </p>
                        <p className="font-body text-xs text-propz-charcoal/50 mt-1">
                          {note.created_by} - {format(new Date(note.created_at), "MMM d, h:mm a")}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="font-body text-sm text-propz-charcoal/50">No notes yet</p>
                  )}
                </div>
                <div className="flex gap-3">
                  <Textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add a note..."
                    className="bg-white resize-none"
                    data-testid="add-note-input"
                  />
                  <Button
                    onClick={handleAddNote}
                    className="btn-primary rounded-xl"
                    disabled={!newNote.trim()}
                    data-testid="add-note-btn"
                  >
                    Add
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};
