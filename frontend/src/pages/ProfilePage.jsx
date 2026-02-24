import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthModal } from "@/components/AuthModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  User,
  Mail,
  Phone,
  Heart,
  Calendar,
  LogOut,
  Edit,
  Check,
} from "lucide-react";
import { API, useAuth } from "@/App";
import axios from "axios";
import { toast } from "sonner";
import { motion } from "framer-motion";

export const ProfilePage = () => {
  const { isAuthenticated, user, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [stats, setStats] = useState({
    shortlist: 0,
    visits: 0,
  });

  useEffect(() => {
    if (isAuthenticated) {
      fetchStats();
    }
  }, [isAuthenticated]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("propz_token");
      const [shortlistRes, visitsRes] = await Promise.all([
        axios.get(`${API}/user/shortlist`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API}/user/site-visits`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      setStats({
        shortlist: shortlistRes.data.projects?.length || 0,
        visits: visitsRes.data.visits?.filter((v) => v.status === "scheduled").length || 0,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
    toast.success("Logged out successfully");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-propz-beige">
        <Navbar />
        <div className="pt-24 container-propz">
          <div className="animate-pulse">
            <div className="h-32 bg-propz-cream rounded-3xl mb-6" />
            <div className="h-64 bg-propz-cream rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-propz-beige">
        <Navbar />
        <div className="pt-24 section-padding">
          <div className="container-propz">
            <Card className="card-luxury max-w-md mx-auto text-center py-16">
              <div className="w-20 h-20 bg-propz-maroon/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <User className="h-10 w-10 text-propz-maroon" />
              </div>
              <h2 className="font-display text-2xl font-bold text-propz-charcoal mb-4">
                Your Profile
              </h2>
              <p className="font-body text-propz-charcoal/60 mb-8">
                Sign in to view and manage your profile.
              </p>
              <Button
                onClick={() => setAuthModalOpen(true)}
                className="btn-primary rounded-xl"
                data-testid="login-profile-btn"
              >
                Sign In to Continue
              </Button>
            </Card>
          </div>
        </div>
        <Footer />
        <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-propz-beige" data-testid="profile-page">
      <Navbar />

      <section className="pt-24 pb-8 bg-propz-cream">
        <div className="container-propz">
          <div className="flex items-center gap-2 text-sm font-body text-propz-charcoal/60 mb-6">
            <Link to="/" className="hover:text-propz-maroon">Home</Link>
            <span>/</span>
            <span className="text-propz-charcoal">Profile</span>
          </div>

          <h1 className="font-display text-3xl md:text-4xl font-bold text-propz-charcoal">
            My Profile
          </h1>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-propz">
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Profile Card */}
            <Card className="card-luxury" data-testid="profile-card">
              <div className="flex items-center gap-6 mb-6">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={user?.picture} />
                  <AvatarFallback className="bg-propz-maroon text-white text-2xl font-display">
                    {user?.name?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="font-display text-2xl font-bold text-propz-charcoal">
                    {user?.name}
                  </h2>
                  <p className="font-body text-propz-charcoal/60">
                    Member since {new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                  </p>
                </div>
              </div>

              <Separator className="my-6" />

              <div className="space-y-4">
                {user?.email && (
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-propz-beige/50 flex items-center justify-center">
                      <Mail className="h-5 w-5 text-propz-maroon" />
                    </div>
                    <div>
                      <p className="font-body text-sm text-propz-charcoal/60">Email</p>
                      <p className="font-body font-medium text-propz-charcoal">
                        {user.email}
                      </p>
                    </div>
                  </div>
                )}

                {user?.phone && (
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-propz-beige/50 flex items-center justify-center">
                      <Phone className="h-5 w-5 text-propz-maroon" />
                    </div>
                    <div>
                      <p className="font-body text-sm text-propz-charcoal/60">Phone</p>
                      <p className="font-body font-medium text-propz-charcoal">
                        {user.phone}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Stats Card */}
            <Card className="card-luxury" data-testid="stats-card">
              <h3 className="font-display text-xl font-semibold text-propz-charcoal mb-6">
                Activity
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <Link to="/shortlist">
                  <div className="p-4 bg-propz-beige/50 rounded-xl hover:bg-propz-beige transition-colors">
                    <div className="flex items-center gap-3 mb-2">
                      <Heart className="h-5 w-5 text-propz-maroon" />
                      <span className="font-body text-sm text-propz-charcoal/60">
                        Shortlisted
                      </span>
                    </div>
                    <p className="font-display text-3xl font-bold text-propz-charcoal">
                      {stats.shortlist}
                    </p>
                  </div>
                </Link>
                <Link to="/site-visits">
                  <div className="p-4 bg-propz-beige/50 rounded-xl hover:bg-propz-beige transition-colors">
                    <div className="flex items-center gap-3 mb-2">
                      <Calendar className="h-5 w-5 text-propz-maroon" />
                      <span className="font-body text-sm text-propz-charcoal/60">
                        Scheduled Visits
                      </span>
                    </div>
                    <p className="font-display text-3xl font-bold text-propz-charcoal">
                      {stats.visits}
                    </p>
                  </div>
                </Link>
              </div>
            </Card>

            {/* Quick Links */}
            <Card className="card-luxury" data-testid="quick-links-card">
              <h3 className="font-display text-xl font-semibold text-propz-charcoal mb-6">
                Quick Links
              </h3>
              <div className="space-y-3">
                <Link
                  to="/shortlist"
                  className="flex items-center justify-between p-4 bg-propz-beige/50 rounded-xl hover:bg-propz-beige transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Heart className="h-5 w-5 text-propz-maroon" />
                    <span className="font-body font-medium text-propz-charcoal">
                      My Shortlist
                    </span>
                  </div>
                  <Badge className="bg-propz-maroon/10 text-propz-maroon">
                    {stats.shortlist}
                  </Badge>
                </Link>
                <Link
                  to="/site-visits"
                  className="flex items-center justify-between p-4 bg-propz-beige/50 rounded-xl hover:bg-propz-beige transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-propz-maroon" />
                    <span className="font-body font-medium text-propz-charcoal">
                      Site Visits
                    </span>
                  </div>
                  <Badge className="bg-propz-maroon/10 text-propz-maroon">
                    {stats.visits}
                  </Badge>
                </Link>
                <Link
                  to="/compare"
                  className="flex items-center justify-between p-4 bg-propz-beige/50 rounded-xl hover:bg-propz-beige transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Check className="h-5 w-5 text-propz-maroon" />
                    <span className="font-body font-medium text-propz-charcoal">
                      Compare Properties
                    </span>
                  </div>
                </Link>
              </div>
            </Card>

            {/* Logout */}
            <Button
              variant="outline"
              onClick={handleLogout}
              className="w-full h-12 font-body text-red-500 border-red-200 hover:bg-red-50 rounded-xl"
              data-testid="logout-btn"
            >
              <LogOut className="h-5 w-5 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
