import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PropertyCard } from "@/components/PropertyCard";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Search,
  MapPin,
  Building2,
  Castle,
  LayoutGrid,
  ArrowRight,
  ChevronRight,
  Sparkles,
  Shield,
  Users,
  TrendingUp,
} from "lucide-react";
import { API } from "@/App";
import axios from "axios";
import { motion } from "framer-motion";
import { toast } from "sonner";

export const HomePage = () => {
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const [areas, setAreas] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Seed database first
      await axios.post(`${API}/seed`);
      
      const [projectsRes, areasRes] = await Promise.all([
        axios.get(`${API}/projects/featured`),
        axios.get(`${API}/projects/areas`),
      ]);
      setFeaturedProjects(projectsRes.data.projects || []);
      setAreas(areasRes.data.areas || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const propertyTypes = [
    { name: "Apartments", icon: Building2, href: "/listings/apartment", count: "500+" },
    { name: "Villas", icon: Castle, href: "/listings/villa", count: "120+" },
    { name: "Plots", icon: LayoutGrid, href: "/listings/plot", count: "80+" },
  ];

  const features = [
    {
      icon: Sparkles,
      title: "Verified Properties",
      description: "Every listing is verified by our team for authenticity",
    },
    {
      icon: Shield,
      title: "Safe Transactions",
      description: "Secure and transparent property transactions",
    },
    {
      icon: Users,
      title: "Expert Guidance",
      description: "Dedicated relationship managers for your journey",
    },
    {
      icon: TrendingUp,
      title: "Market Insights",
      description: "Data-driven recommendations for best investments",
    },
  ];

  const handleShortlist = async (projectId, add) => {
    try {
      const token = localStorage.getItem("propz_token");
      if (add) {
        await axios.post(
          `${API}/user/shortlist/${projectId}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Added to shortlist");
      } else {
        await axios.delete(`${API}/user/shortlist/${projectId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Removed from shortlist");
      }
      return true;
    } catch (error) {
      toast.error(error.response?.data?.detail || "Action failed");
      return false;
    }
  };

  return (
    <div className="min-h-screen bg-propz-beige">
      <Navbar />

      {/* Hero Section */}
      <section
        className="relative min-h-[90vh] flex items-center pt-20"
        data-testid="hero-section"
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1758193431393-0aead94a6a1b?w=1920&q=80')`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-propz-charcoal/90 via-propz-charcoal/70 to-transparent" />
        </div>

        <div className="container-propz relative z-10">
          <div className="max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="label-style text-propz-gold mb-4"
            >
              Find Your Dream Home in Bengaluru
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="font-display text-5xl md:text-7xl font-bold text-white leading-tight mb-6"
            >
              Discover
              <br />
              Premium
              <br />
              Living
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="font-body text-lg text-white/80 mb-8 max-w-lg"
            >
              Explore handpicked apartments, villas, and plots from top
              developers across Bengaluru's most sought-after locations.
            </motion.p>

            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex gap-3"
            >
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-propz-charcoal/50" />
                <Input
                  type="text"
                  placeholder="Search by location, project or developer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-14 pl-12 pr-4 rounded-xl border-none bg-white font-body text-propz-charcoal"
                  data-testid="hero-search-input"
                />
              </div>
              <Link to={`/listings?search=${encodeURIComponent(searchQuery)}`}>
                <Button
                  className="h-14 px-8 btn-primary rounded-xl"
                  data-testid="hero-search-btn"
                >
                  Search
                </Button>
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex gap-8 mt-12"
            >
              <div>
                <p className="font-display text-3xl font-bold text-white">500+</p>
                <p className="font-body text-sm text-white/60">Properties</p>
              </div>
              <div>
                <p className="font-display text-3xl font-bold text-white">50+</p>
                <p className="font-body text-sm text-white/60">Developers</p>
              </div>
              <div>
                <p className="font-display text-3xl font-bold text-white">11</p>
                <p className="font-body text-sm text-white/60">Locations</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Property Types */}
      <section className="section-padding" data-testid="property-types-section">
        <div className="container-propz">
          <div className="text-center mb-12">
            <p className="label-style mb-2">Browse by</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-propz-charcoal">
              Property Type
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {propertyTypes.map((type, index) => (
              <motion.div
                key={type.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <Link to={type.href}>
                  <Card className="card-luxury p-8 flex items-center gap-6 group">
                    <div className="w-16 h-16 rounded-2xl bg-propz-maroon/10 flex items-center justify-center group-hover:bg-propz-maroon transition-colors">
                      <type.icon className="h-8 w-8 text-propz-maroon group-hover:text-white transition-colors" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-display text-xl font-semibold text-propz-charcoal mb-1">
                        {type.name}
                      </h3>
                      <p className="font-body text-sm text-propz-charcoal/60">
                        {type.count} Properties
                      </p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-propz-charcoal/30 group-hover:text-propz-maroon transition-colors" />
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section
        className="section-padding bg-propz-cream"
        data-testid="featured-section"
      >
        <div className="container-propz">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="label-style mb-2">Handpicked for You</p>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-propz-charcoal">
                Featured Projects
              </h2>
            </div>
            <Link
              to="/listings"
              className="hidden md:flex items-center gap-2 font-body text-propz-maroon font-semibold hover:gap-3 transition-all"
            >
              View All <ChevronRight className="h-5 w-5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-propz-beige/50 animate-pulse rounded-3xl h-96"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProjects.map((project) => (
                <PropertyCard
                  key={project.project_id}
                  project={project}
                  onShortlist={handleShortlist}
                />
              ))}
            </div>
          )}

          <Link to="/listings" className="md:hidden mt-8 block">
            <Button className="w-full btn-secondary rounded-xl h-12">
              View All Properties
            </Button>
          </Link>
        </div>
      </section>

      {/* Locations */}
      <section className="section-padding" data-testid="locations-section">
        <div className="container-propz">
          <div className="text-center mb-12">
            <p className="label-style mb-2">Explore</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-propz-charcoal">
              Popular Locations
            </h2>
          </div>

          <div className="flex flex-wrap gap-4 justify-center">
            {areas.map((area, index) => (
              <motion.div
                key={area}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Link to={`/locations/${area.toLowerCase().replace(/ /g, "-")}`}>
                  <Badge
                    variant="outline"
                    className="px-5 py-3 text-base font-body border-propz-charcoal/20 hover:bg-propz-maroon hover:text-white hover:border-propz-maroon transition-colors cursor-pointer"
                    data-testid={`location-badge-${area}`}
                  >
                    <MapPin className="h-4 w-4 mr-2" />
                    {area}
                  </Badge>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        className="section-padding bg-propz-charcoal"
        data-testid="features-section"
      >
        <div className="container-propz">
          <div className="text-center mb-16">
            <p className="label-style text-propz-gold mb-2">Why Choose Us</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white">
              The Propz Advantage
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-propz-maroon/20 flex items-center justify-center mx-auto mb-6">
                  <feature.icon className="h-8 w-8 text-propz-maroon" />
                </div>
                <h3 className="font-display text-xl font-semibold text-white mb-3">
                  {feature.title}
                </h3>
                <p className="font-body text-white/60">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding" data-testid="cta-section">
        <div className="container-propz">
          <Card className="card-luxury p-12 md:p-16 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-propz-maroon/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-propz-gold/10 rounded-full translate-y-1/2 -translate-x-1/2" />

            <div className="relative">
              <p className="label-style mb-2">Ready to Find Your Dream Home?</p>
              <h2 className="font-display text-3xl md:text-5xl font-bold text-propz-charcoal mb-6">
                Let Us Help You
              </h2>
              <p className="font-body text-lg text-propz-charcoal/70 max-w-xl mx-auto mb-8">
                Connect with our property experts and get personalized
                recommendations based on your preferences.
              </p>
              <div className="max-w-md mx-auto">
                <WhatsAppButton projectName="premium properties" />
              </div>
            </div>
          </Card>
        </div>
      </section>

      <Footer />
      <WhatsAppButton projectName="premium properties" fixed />
    </div>
  );
};
