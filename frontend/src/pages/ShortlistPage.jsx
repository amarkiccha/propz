import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PropertyCard } from "@/components/PropertyCard";
import { AuthModal } from "@/components/AuthModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heart, Trash2, ArrowRight } from "lucide-react";
import { API, useAuth } from "@/App";
import axios from "axios";
import { toast } from "sonner";
import { motion } from "framer-motion";

export const ShortlistPage = () => {
  const { isAuthenticated, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  const [shortlist, setShortlist] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      fetchShortlist();
    } else if (!authLoading && !isAuthenticated) {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated]);

  const fetchShortlist = async () => {
    try {
      const token = localStorage.getItem("propz_token");
      const response = await axios.get(`${API}/user/shortlist`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setShortlist(response.data.shortlist || []);
      setProjects(response.data.projects || []);
    } catch (error) {
      console.error("Error fetching shortlist:", error);
      toast.error("Failed to load shortlist");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (projectId) => {
    try {
      const token = localStorage.getItem("propz_token");
      await axios.delete(`${API}/user/shortlist/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProjects(projects.filter((p) => p.project_id !== projectId));
      setShortlist(shortlist.filter((s) => s.project_id !== projectId));
      toast.success("Removed from shortlist");
    } catch (error) {
      toast.error("Failed to remove");
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-propz-beige">
        <Navbar />
        <div className="pt-24 pb-8 container-propz">
          <div className="animate-pulse">
            <div className="h-10 bg-propz-cream rounded w-48 mb-8" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-96 bg-propz-cream rounded-3xl" />
              ))}
            </div>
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
                <Heart className="h-10 w-10 text-propz-maroon" />
              </div>
              <h2 className="font-display text-2xl font-bold text-propz-charcoal mb-4">
                Save Your Favorites
              </h2>
              <p className="font-body text-propz-charcoal/60 mb-8">
                Sign in to create your shortlist and keep track of properties you love.
              </p>
              <Button
                onClick={() => setAuthModalOpen(true)}
                className="btn-primary rounded-xl"
                data-testid="login-shortlist-btn"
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
    <div className="min-h-screen bg-propz-beige" data-testid="shortlist-page">
      <Navbar />

      <section className="pt-24 pb-8 bg-propz-cream">
        <div className="container-propz">
          <div className="flex items-center gap-2 text-sm font-body text-propz-charcoal/60 mb-6">
            <Link to="/" className="hover:text-propz-maroon">Home</Link>
            <span>/</span>
            <span className="text-propz-charcoal">Shortlist</span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-propz-charcoal">
                My Shortlist
              </h1>
              <p className="font-body text-propz-charcoal/60 mt-2">
                {projects.length} {projects.length === 1 ? "property" : "properties"} saved
              </p>
            </div>
            {projects.length > 1 && (
              <Link to="/compare">
                <Button className="btn-secondary rounded-xl">
                  Compare Properties
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-propz">
          {projects.length === 0 ? (
            <Card className="card-luxury max-w-md mx-auto text-center py-16">
              <div className="w-20 h-20 bg-propz-maroon/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="h-10 w-10 text-propz-maroon" />
              </div>
              <h2 className="font-display text-2xl font-bold text-propz-charcoal mb-4">
                Your shortlist is empty
              </h2>
              <p className="font-body text-propz-charcoal/60 mb-8">
                Start exploring properties and save your favorites here.
              </p>
              <Link to="/listings">
                <Button className="btn-primary rounded-xl">
                  Browse Properties <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projects.map((project) => (
                <div key={project.project_id} className="relative">
                  <PropertyCard
                    project={project}
                    isShortlisted={true}
                    onShortlist={(id, add) => {
                      if (!add) handleRemove(id);
                      return true;
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};
