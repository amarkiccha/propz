import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  Building2,
  Users,
  TrendingUp,
  LogOut,
  ChevronRight,
  Bell,
  Menu,
  X,
} from "lucide-react";
import { API } from "@/App";
import axios from "axios";
import { toast } from "sonner";
import { motion } from "framer-motion";

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
      const [adminRes, analyticsRes] = await Promise.all([
        axios.get(`${API}/admin/me`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API}/admin/analytics`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      setAdmin(adminRes.data);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      localStorage.removeItem("propz_admin_token");
      navigate("/admin/login");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("propz_admin_token");
    navigate("/admin/login");
    toast.success("Logged out");
  };

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard, active: true },
    { label: "Projects", href: "/admin/projects", icon: Building2 },
    { label: "Leads", href: "/admin/leads", icon: Users },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-propz-beige flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="w-16 h-16 bg-propz-maroon/20 rounded-full mx-auto mb-4" />
          <p className="font-body text-propz-charcoal/60">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-propz-beige" data-testid="admin-dashboard">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-propz-charcoal transform transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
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

          {/* Nav Items */}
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

          {/* User Section */}
          <div className="p-4 border-t border-white/10">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-10 h-10 rounded-full bg-propz-maroon flex items-center justify-center text-white font-display">
                {admin?.name?.charAt(0)}
              </div>
              <div className="flex-1">
                <p className="font-body text-sm text-white font-medium">
                  {admin?.name}
                </p>
                <p className="font-body text-xs text-white/60">{admin?.role}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="w-full mt-2 text-white/60 hover:text-white hover:bg-white/5"
              data-testid="admin-logout-btn"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Bar */}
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
                Dashboard
              </h1>
            </div>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5 text-propz-charcoal" />
              {analytics?.new_leads > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-propz-maroon text-white text-xs rounded-full flex items-center justify-center">
                  {analytics.new_leads}
                </span>
              )}
            </Button>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="card-luxury">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-propz-maroon/10 flex items-center justify-center">
                    <Building2 className="h-6 w-6 text-propz-maroon" />
                  </div>
                  <Badge className="bg-green-100 text-green-700">Active</Badge>
                </div>
                <p className="font-body text-sm text-propz-charcoal/60 mb-1">
                  Total Projects
                </p>
                <p className="font-display text-3xl font-bold text-propz-charcoal">
                  {analytics?.total_projects || 0}
                </p>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <Card className="card-luxury">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-propz-gold/10 flex items-center justify-center">
                    <Users className="h-6 w-6 text-propz-gold" />
                  </div>
                  <Badge className="bg-amber-100 text-amber-700">
                    {analytics?.new_leads || 0} New
                  </Badge>
                </div>
                <p className="font-body text-sm text-propz-charcoal/60 mb-1">
                  Total Leads
                </p>
                <p className="font-display text-3xl font-bold text-propz-charcoal">
                  {analytics?.total_leads || 0}
                </p>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <Card className="card-luxury">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <p className="font-body text-sm text-propz-charcoal/60 mb-1">
                  Registered Users
                </p>
                <p className="font-display text-3xl font-bold text-propz-charcoal">
                  {analytics?.total_users || 0}
                </p>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.3 }}
            >
              <Card className="card-luxury">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
                <p className="font-body text-sm text-propz-charcoal/60 mb-1">
                  Site Visits
                </p>
                <p className="font-display text-3xl font-bold text-propz-charcoal">
                  {analytics?.total_visits || 0}
                </p>
              </Card>
            </motion.div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card className="card-luxury">
              <h3 className="font-display text-xl font-semibold text-propz-charcoal mb-4">
                Lead Sources
              </h3>
              <div className="space-y-3">
                {analytics?.lead_sources?.map((source) => (
                  <div
                    key={source._id}
                    className="flex items-center justify-between p-3 bg-propz-beige/50 rounded-xl"
                  >
                    <span className="font-body text-propz-charcoal capitalize">
                      {source._id || "Unknown"}
                    </span>
                    <Badge className="bg-propz-maroon/10 text-propz-maroon">
                      {source.count}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="card-luxury">
              <h3 className="font-display text-xl font-semibold text-propz-charcoal mb-4">
                Lead Status
              </h3>
              <div className="space-y-3">
                {analytics?.lead_statuses?.map((status) => (
                  <div
                    key={status._id}
                    className="flex items-center justify-between p-3 bg-propz-beige/50 rounded-xl"
                  >
                    <span className="font-body text-propz-charcoal capitalize">
                      {status._id || "Unknown"}
                    </span>
                    <Badge
                      className={`${
                        status._id === "new"
                          ? "bg-blue-100 text-blue-700"
                          : status._id === "converted"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {status.count}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link to="/admin/projects">
              <Card className="card-luxury hover:shadow-hover transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-propz-maroon/10 flex items-center justify-center">
                      <Building2 className="h-6 w-6 text-propz-maroon" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-propz-charcoal">
                        Manage Projects
                      </h3>
                      <p className="font-body text-sm text-propz-charcoal/60">
                        Add, edit, or delete projects
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-propz-charcoal/30" />
                </div>
              </Card>
            </Link>

            <Link to="/admin/leads">
              <Card className="card-luxury hover:shadow-hover transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-propz-gold/10 flex items-center justify-center">
                      <Users className="h-6 w-6 text-propz-gold" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-propz-charcoal">
                        Lead Management
                      </h3>
                      <p className="font-body text-sm text-propz-charcoal/60">
                        Track and manage leads
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-propz-charcoal/30" />
                </div>
              </Card>
            </Link>
          </div>
        </main>
      </div>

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
