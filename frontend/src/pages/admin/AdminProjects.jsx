import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { Textarea } from "@/components/ui/textarea";
import {
  LayoutDashboard,
  Building2,
  Users,
  LogOut,
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Menu,
  X,
} from "lucide-react";
import { API } from "@/App";
import axios from "axios";
import { toast } from "sonner";

export const AdminProjects = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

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
      fetchProjects();
    } catch (error) {
      localStorage.removeItem("propz_admin_token");
      navigate("/admin/login");
    }
  };

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem("propz_admin_token");
      const response = await axios.get(`${API}/admin/projects`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProjects(response.data.projects || []);
    } catch (error) {
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (projectId) => {
    if (!confirm("Are you sure you want to delete this project?")) return;

    try {
      const token = localStorage.getItem("propz_admin_token");
      await axios.delete(`${API}/admin/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Project deleted");
      fetchProjects();
    } catch (error) {
      toast.error("Failed to delete project");
    }
  };

  const handleUpdate = async () => {
    if (!selectedProject) return;

    try {
      const token = localStorage.getItem("propz_admin_token");
      await axios.put(
        `${API}/admin/projects/${selectedProject.project_id}`,
        {
          status: selectedProject.status,
          is_featured: selectedProject.is_featured,
          price_min: selectedProject.price_min,
          price_max: selectedProject.price_max,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Project updated");
      setEditModalOpen(false);
      fetchProjects();
    } catch (error) {
      toast.error("Failed to update project");
    }
  };

  const filteredProjects = projects.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.developer?.toLowerCase().includes(search.toLowerCase()) ||
      p.area?.toLowerCase().includes(search.toLowerCase())
  );

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Projects", href: "/admin/projects", icon: Building2, active: true },
    { label: "Leads", href: "/admin/leads", icon: Users },
  ];

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "ready to move":
      case "ready":
        return "bg-green-100 text-green-700";
      case "under construction":
        return "bg-amber-100 text-amber-700";
      case "upcoming":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-propz-beige" data-testid="admin-projects-page">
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
                Projects
              </h1>
            </div>
          </div>
        </header>

        <main className="p-6">
          {/* Search */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-propz-charcoal/50" />
              <Input
                type="text"
                placeholder="Search projects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-12 pl-12 bg-white font-body"
                data-testid="projects-search"
              />
            </div>
            <Badge className="bg-propz-maroon/10 text-propz-maroon font-body">
              {filteredProjects.length} projects
            </Badge>
          </div>

          {/* Table */}
          <Card className="card-luxury overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-propz-beige/50">
                    <TableHead className="font-body font-semibold">Project</TableHead>
                    <TableHead className="font-body font-semibold">Developer</TableHead>
                    <TableHead className="font-body font-semibold">Location</TableHead>
                    <TableHead className="font-body font-semibold">Type</TableHead>
                    <TableHead className="font-body font-semibold">Status</TableHead>
                    <TableHead className="font-body font-semibold">Featured</TableHead>
                    <TableHead className="font-body font-semibold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="animate-pulse font-body text-propz-charcoal/60">
                          Loading...
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : filteredProjects.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <p className="font-body text-propz-charcoal/60">
                          No projects found
                        </p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProjects.map((project) => (
                      <TableRow key={project.project_id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <img
                              src={project.images?.[0]}
                              alt={project.name}
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                            <span className="font-body font-medium text-propz-charcoal">
                              {project.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="font-body text-propz-charcoal/70">
                          {project.developer}
                        </TableCell>
                        <TableCell className="font-body text-propz-charcoal/70">
                          {project.area}
                        </TableCell>
                        <TableCell className="font-body text-propz-charcoal/70">
                          {project.property_type}
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(project.status)}>
                            {project.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {project.is_featured ? (
                            <Badge className="bg-propz-gold/20 text-propz-gold">
                              Featured
                            </Badge>
                          ) : (
                            <span className="text-propz-charcoal/40 font-body text-sm">
                              No
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link to={`/project/${project.slug}`} target="_blank">
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => {
                                setSelectedProject(project);
                                setEditModalOpen(true);
                              }}
                              data-testid={`edit-project-${project.project_id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-red-500 hover:text-red-600"
                              onClick={() => handleDelete(project.project_id)}
                              data-testid={`delete-project-${project.project_id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </main>
      </div>

      {/* Edit Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="bg-propz-cream" data-testid="edit-project-modal">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              Edit Project
            </DialogTitle>
          </DialogHeader>

          {selectedProject && (
            <div className="space-y-4 mt-4">
              <div>
                <label className="font-body text-sm font-medium text-propz-charcoal mb-2 block">
                  Status
                </label>
                <Select
                  value={selectedProject.status}
                  onValueChange={(value) =>
                    setSelectedProject({ ...selectedProject, status: value })
                  }
                >
                  <SelectTrigger className="h-12 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ready to Move">Ready to Move</SelectItem>
                    <SelectItem value="Under Construction">Under Construction</SelectItem>
                    <SelectItem value="Upcoming">Upcoming</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-body text-sm font-medium text-propz-charcoal mb-2 block">
                    Min Price (Lakhs)
                  </label>
                  <Input
                    type="number"
                    value={selectedProject.price_min}
                    onChange={(e) =>
                      setSelectedProject({
                        ...selectedProject,
                        price_min: parseFloat(e.target.value),
                      })
                    }
                    className="h-12 bg-white"
                  />
                </div>
                <div>
                  <label className="font-body text-sm font-medium text-propz-charcoal mb-2 block">
                    Max Price (Lakhs)
                  </label>
                  <Input
                    type="number"
                    value={selectedProject.price_max}
                    onChange={(e) =>
                      setSelectedProject({
                        ...selectedProject,
                        price_max: parseFloat(e.target.value),
                      })
                    }
                    className="h-12 bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="featured"
                  checked={selectedProject.is_featured}
                  onChange={(e) =>
                    setSelectedProject({
                      ...selectedProject,
                      is_featured: e.target.checked,
                    })
                  }
                  className="w-4 h-4"
                />
                <label htmlFor="featured" className="font-body text-propz-charcoal">
                  Featured Project
                </label>
              </div>

              <Button
                onClick={handleUpdate}
                className="w-full btn-primary h-12 rounded-xl"
                data-testid="save-project-btn"
              >
                Save Changes
              </Button>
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
