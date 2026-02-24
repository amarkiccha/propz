import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { AuthModal } from "@/components/AuthModal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Heart,
  MapPin,
  Building2,
  Bed,
  Square,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  X,
  GitCompare,
  Car,
  TreePine,
  Dumbbell,
  Waves,
  Shield,
  Zap,
  Users,
  Phone,
} from "lucide-react";
import { API, useAuth, useCompare } from "@/App";
import axios from "axios";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export const ProjectDetailPage = () => {
  const { slug } = useParams();
  const { isAuthenticated, user } = useAuth();
  const { compareList, addToCompare, removeFromCompare } = useCompare();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [isShortlisted, setIsShortlisted] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const isInCompare = compareList.find((p) => p.project_id === project?.project_id);

  useEffect(() => {
    fetchProject();
  }, [slug]);

  useEffect(() => {
    if (project && isAuthenticated) {
      checkShortlist();
    }
  }, [project, isAuthenticated]);

  const fetchProject = async () => {
    try {
      const response = await axios.get(`${API}/projects/${slug}`);
      setProject(response.data);
    } catch (error) {
      console.error("Error fetching project:", error);
      toast.error("Failed to load project");
    } finally {
      setLoading(false);
    }
  };

  const checkShortlist = async () => {
    try {
      const token = localStorage.getItem("propz_token");
      const response = await axios.get(`${API}/user/shortlist`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const shortlisted = response.data.shortlist?.some(
        (s) => s.project_id === project.project_id
      );
      setIsShortlisted(shortlisted);
    } catch (error) {
      console.error("Error checking shortlist:", error);
    }
  };

  const handleShortlist = async () => {
    if (!isAuthenticated) {
      setAuthModalOpen(true);
      return;
    }

    try {
      const token = localStorage.getItem("propz_token");
      if (isShortlisted) {
        await axios.delete(`${API}/user/shortlist/${project.project_id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Removed from shortlist");
      } else {
        await axios.post(
          `${API}/user/shortlist/${project.project_id}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Added to shortlist");
      }
      setIsShortlisted(!isShortlisted);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Action failed");
    }
  };

  const handleCompare = () => {
    if (!isAuthenticated) {
      setAuthModalOpen(true);
      return;
    }

    if (isInCompare) {
      removeFromCompare(project.project_id);
      toast.info("Removed from comparison");
    } else {
      const added = addToCompare(project);
      if (added) {
        toast.success("Added to comparison");
      } else {
        toast.error("Maximum 4 projects can be compared");
      }
    }
  };

  const formatPrice = (price) => {
    if (price >= 100) {
      return `${(price / 100).toFixed(2)} Cr`;
    }
    return `${price} L`;
  };

  const getAmenityIcon = (amenity) => {
    const lowerAmenity = amenity.toLowerCase();
    if (lowerAmenity.includes("pool") || lowerAmenity.includes("swim")) return Waves;
    if (lowerAmenity.includes("gym") || lowerAmenity.includes("fitness")) return Dumbbell;
    if (lowerAmenity.includes("garden") || lowerAmenity.includes("park")) return TreePine;
    if (lowerAmenity.includes("parking") || lowerAmenity.includes("ev")) return Car;
    if (lowerAmenity.includes("security") || lowerAmenity.includes("cctv")) return Shield;
    if (lowerAmenity.includes("power") || lowerAmenity.includes("backup")) return Zap;
    if (lowerAmenity.includes("club") || lowerAmenity.includes("party")) return Users;
    return Check;
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "ready to move":
      case "ready":
        return "bg-green-500";
      case "under construction":
        return "bg-amber-500";
      case "upcoming":
        return "bg-blue-500";
      default:
        return "bg-gray-500";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-propz-beige">
        <Navbar />
        <div className="pt-20 flex items-center justify-center h-[60vh]">
          <div className="animate-pulse text-center">
            <div className="w-16 h-16 bg-propz-maroon/20 rounded-full mx-auto mb-4" />
            <p className="font-body text-propz-charcoal/60">Loading project...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-propz-beige">
        <Navbar />
        <div className="pt-20 flex items-center justify-center h-[60vh]">
          <div className="text-center">
            <h2 className="font-display text-2xl text-propz-charcoal mb-4">
              Project not found
            </h2>
            <Link to="/listings">
              <Button className="btn-primary rounded-xl">Browse Properties</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-propz-beige" data-testid="project-detail-page">
      <Navbar />

      {/* Hero Banner */}
      <section className="relative h-[70vh] md:h-[80vh]" data-testid="project-hero">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${project.images?.[activeImage]}')` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-propz-charcoal via-propz-charcoal/30 to-transparent" />
        </div>

        {/* Navigation Arrows */}
        {project.images?.length > 1 && (
          <>
            <button
              onClick={() =>
                setActiveImage(
                  (prev) => (prev - 1 + project.images.length) % project.images.length
                )
              }
              className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center hover:bg-white/40 transition-colors"
              data-testid="prev-image-btn"
            >
              <ChevronLeft className="h-6 w-6 text-white" />
            </button>
            <button
              onClick={() =>
                setActiveImage((prev) => (prev + 1) % project.images.length)
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center hover:bg-white/40 transition-colors"
              data-testid="next-image-btn"
            >
              <ChevronRight className="h-6 w-6 text-white" />
            </button>
          </>
        )}

        {/* Thumbnail Navigation */}
        <div className="absolute bottom-32 left-1/2 -translate-x-1/2 flex gap-2">
          {project.images?.slice(0, 5).map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveImage(idx)}
              className={`w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                activeImage === idx
                  ? "border-white scale-110"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
          {project.images?.length > 5 && (
            <button
              onClick={() => setGalleryOpen(true)}
              className="w-16 h-12 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center text-white font-body text-sm"
              data-testid="view-gallery-btn"
            >
              +{project.images.length - 5}
            </button>
          )}
        </div>

        {/* Hero Content */}
        <div className="absolute bottom-0 left-0 right-0 container-propz pb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <Badge className={`${getStatusColor(project.status)} text-white mb-4`}>
                {project.status}
              </Badge>
              <p className="label-style text-propz-gold mb-2">{project.developer}</p>
              <h1 className="font-display text-4xl md:text-6xl font-bold text-white mb-2">
                {project.name}
              </h1>
              <div className="flex items-center gap-2 text-white/80">
                <MapPin className="h-5 w-5" />
                <span className="font-body text-lg">{project.location}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                variant="secondary"
                size="lg"
                className={`h-14 px-6 rounded-xl ${
                  isShortlisted
                    ? "bg-propz-maroon text-white border-propz-maroon"
                    : "bg-white/10 backdrop-blur text-white border-white/20 hover:bg-white hover:text-propz-charcoal"
                }`}
                onClick={handleShortlist}
                data-testid="shortlist-btn"
              >
                <Heart className={`h-5 w-5 mr-2 ${isShortlisted ? "fill-current" : ""}`} />
                {isShortlisted ? "Shortlisted" : "Shortlist"}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                className={`h-14 px-6 rounded-xl ${
                  isInCompare
                    ? "bg-propz-gold text-white border-propz-gold"
                    : "bg-white/10 backdrop-blur text-white border-white/20 hover:bg-white hover:text-propz-charcoal"
                }`}
                onClick={handleCompare}
                data-testid="compare-btn"
              >
                <GitCompare className="h-5 w-5 mr-2" />
                {isInCompare ? "In Compare" : "Compare"}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="bg-propz-maroon py-6" data-testid="stats-strip">
        <div className="container-propz">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-white">
            <div className="text-center">
              <p className="font-display text-2xl md:text-3xl font-bold">
                ₹{formatPrice(project.price_min)} - ₹{formatPrice(project.price_max)}
              </p>
              <p className="font-body text-sm text-white/70 mt-1">Price Range</p>
            </div>
            <div className="text-center">
              <p className="font-display text-2xl md:text-3xl font-bold">
                {project.size_min?.toLocaleString()} - {project.size_max?.toLocaleString()}
              </p>
              <p className="font-body text-sm text-white/70 mt-1">Sq.ft</p>
            </div>
            <div className="text-center">
              <p className="font-display text-2xl md:text-3xl font-bold">
                {project.available_units}
              </p>
              <p className="font-body text-sm text-white/70 mt-1">Units Available</p>
            </div>
            <div className="text-center">
              <p className="font-display text-2xl md:text-3xl font-bold">
                {project.possession_date}
              </p>
              <p className="font-body text-sm text-white/70 mt-1">Possession</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="section-padding">
        <div className="container-propz">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Overview */}
              <Card className="card-luxury" data-testid="project-overview">
                <h2 className="font-display text-2xl font-bold text-propz-charcoal mb-4">
                  Overview
                </h2>
                <p className="font-body text-propz-charcoal/70 leading-relaxed mb-6">
                  {project.description}
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-propz-beige/50 rounded-xl">
                    <Building2 className="h-6 w-6 text-propz-maroon mb-2" />
                    <p className="font-body text-sm text-propz-charcoal/60">Type</p>
                    <p className="font-body font-semibold text-propz-charcoal">
                      {project.property_type}
                    </p>
                  </div>
                  <div className="p-4 bg-propz-beige/50 rounded-xl">
                    <Bed className="h-6 w-6 text-propz-maroon mb-2" />
                    <p className="font-body text-sm text-propz-charcoal/60">Config</p>
                    <p className="font-body font-semibold text-propz-charcoal">
                      {project.units_config?.join(", ")}
                    </p>
                  </div>
                  <div className="p-4 bg-propz-beige/50 rounded-xl">
                    <Square className="h-6 w-6 text-propz-maroon mb-2" />
                    <p className="font-body text-sm text-propz-charcoal/60">Total Units</p>
                    <p className="font-body font-semibold text-propz-charcoal">
                      {project.total_units}
                    </p>
                  </div>
                  <div className="p-4 bg-propz-beige/50 rounded-xl">
                    <Calendar className="h-6 w-6 text-propz-maroon mb-2" />
                    <p className="font-body text-sm text-propz-charcoal/60">Possession</p>
                    <p className="font-body font-semibold text-propz-charcoal">
                      {project.possession_date}
                    </p>
                  </div>
                </div>
              </Card>

              {/* Highlights */}
              {project.highlights?.length > 0 && (
                <Card className="card-luxury" data-testid="project-highlights">
                  <h2 className="font-display text-2xl font-bold text-propz-charcoal mb-4">
                    Highlights
                  </h2>
                  <ul className="space-y-3">
                    {project.highlights.map((highlight, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-propz-maroon/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="h-4 w-4 text-propz-maroon" />
                        </div>
                        <span className="font-body text-propz-charcoal/80">{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {/* Unit Configurations */}
              <Card className="card-luxury" data-testid="unit-config">
                <h2 className="font-display text-2xl font-bold text-propz-charcoal mb-4">
                  Unit Configurations
                </h2>
                <Tabs defaultValue={project.units_config?.[0]} className="w-full">
                  <TabsList className="bg-propz-beige/50 p-1 rounded-xl mb-6">
                    {project.units_config?.map((config) => (
                      <TabsTrigger
                        key={config}
                        value={config}
                        className="font-body data-[state=active]:bg-propz-maroon data-[state=active]:text-white rounded-lg"
                      >
                        {config}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {project.units_config?.map((config) => (
                    <TabsContent key={config} value={config}>
                      <div className="p-6 bg-propz-beige/30 rounded-xl">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="font-display text-xl font-semibold text-propz-charcoal">
                              {config}
                            </h3>
                            <p className="font-body text-sm text-propz-charcoal/60">
                              {project.size_min?.toLocaleString()} - {project.size_max?.toLocaleString()} sq.ft
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-display text-2xl font-bold text-propz-maroon">
                              ₹{formatPrice(project.price_min)}
                            </p>
                            <p className="font-body text-sm text-propz-charcoal/60">onwards</p>
                          </div>
                        </div>
                        <WhatsAppButton projectName={`${project.name} - ${config}`} />
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              </Card>

              {/* Amenities */}
              <Card className="card-luxury" data-testid="amenities">
                <h2 className="font-display text-2xl font-bold text-propz-charcoal mb-6">
                  Amenities
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {project.amenities?.map((amenity, idx) => {
                    const Icon = getAmenityIcon(amenity);
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-3 bg-propz-beige/30 rounded-xl"
                      >
                        <div className="w-10 h-10 rounded-lg bg-propz-maroon/10 flex items-center justify-center">
                          <Icon className="h-5 w-5 text-propz-maroon" />
                        </div>
                        <span className="font-body text-sm text-propz-charcoal">
                          {amenity}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* Location & Nearby */}
              <Card className="card-luxury" data-testid="location-section">
                <h2 className="font-display text-2xl font-bold text-propz-charcoal mb-4">
                  Location
                </h2>
                
                {/* Map Placeholder */}
                <div className="w-full h-64 bg-propz-beige/50 rounded-xl mb-6 flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="h-12 w-12 text-propz-maroon mx-auto mb-2" />
                    <p className="font-body text-propz-charcoal/60">{project.location}</p>
                    <p className="font-body text-sm text-propz-charcoal/40">
                      Lat: {project.latitude?.toFixed(4)}, Lng: {project.longitude?.toFixed(4)}
                    </p>
                  </div>
                </div>

                {/* Nearby Landmarks */}
                {project.nearby_landmarks?.length > 0 && (
                  <div>
                    <h3 className="font-display text-lg font-semibold text-propz-charcoal mb-4">
                      Nearby Landmarks
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {project.nearby_landmarks.map((landmark, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-3 bg-propz-beige/30 rounded-xl"
                        >
                          <span className="font-body text-sm text-propz-charcoal">
                            {landmark.name}
                          </span>
                          <Badge variant="outline" className="font-body">
                            {landmark.distance}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            </div>

            {/* Right Sidebar - Sticky */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                {/* Lead Capture Card */}
                <Card className="card-luxury" data-testid="lead-capture">
                  <h3 className="font-display text-xl font-bold text-propz-charcoal mb-2">
                    Interested in this project?
                  </h3>
                  <p className="font-body text-propz-charcoal/60 mb-6">
                    Get brochure, pricing details, and schedule a site visit.
                  </p>
                  <WhatsAppButton projectName={project.name} />
                  <div className="mt-4 flex items-center justify-center gap-2 text-propz-charcoal/60">
                    <Phone className="h-4 w-4" />
                    <span className="font-body text-sm">Or call +91 98765 43210</span>
                  </div>
                </Card>

                {/* Developer Info */}
                <Card className="card-luxury" data-testid="developer-info">
                  <h3 className="font-display text-lg font-semibold text-propz-charcoal mb-4">
                    About Developer
                  </h3>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-propz-maroon/10 flex items-center justify-center">
                      <Building2 className="h-6 w-6 text-propz-maroon" />
                    </div>
                    <div>
                      <p className="font-body font-semibold text-propz-charcoal">
                        {project.developer}
                      </p>
                      <p className="font-body text-sm text-propz-charcoal/60">
                        Premium Developer
                      </p>
                    </div>
                  </div>
                  <Link to={`/listings?search=${encodeURIComponent(project.developer)}`}>
                    <Button variant="outline" className="w-full h-12 font-body rounded-xl">
                      View All Projects
                    </Button>
                  </Link>
                </Card>

                {/* Compare Widget */}
                {compareList.length > 0 && (
                  <Card className="card-luxury bg-propz-gold/10" data-testid="compare-widget">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-display text-lg font-semibold text-propz-charcoal">
                        Compare Projects
                      </h3>
                      <Badge className="bg-propz-gold text-white">
                        {compareList.length}/4
                      </Badge>
                    </div>
                    <div className="space-y-2 mb-4">
                      {compareList.map((p) => (
                        <div
                          key={p.project_id}
                          className="flex items-center justify-between p-2 bg-white rounded-lg"
                        >
                          <span className="font-body text-sm text-propz-charcoal truncate">
                            {p.name}
                          </span>
                          <button
                            onClick={() => removeFromCompare(p.project_id)}
                            className="text-propz-charcoal/40 hover:text-red-500"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <Link to="/compare">
                      <Button className="w-full btn-primary rounded-xl">
                        Compare Now
                      </Button>
                    </Link>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Modal */}
      <Dialog open={galleryOpen} onOpenChange={setGalleryOpen}>
        <DialogContent className="max-w-4xl bg-propz-charcoal border-none">
          <DialogHeader>
            <DialogTitle className="text-white font-display">Gallery</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-[70vh] overflow-y-auto p-4">
            {project.images?.map((img, idx) => (
              <div
                key={idx}
                className="aspect-video rounded-xl overflow-hidden cursor-pointer"
                onClick={() => {
                  setActiveImage(idx);
                  setGalleryOpen(false);
                }}
              >
                <img
                  src={img}
                  alt={`Gallery ${idx + 1}`}
                  className="w-full h-full object-cover hover:scale-105 transition-transform"
                />
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
      <WhatsAppButton projectName={project.name} fixed />
      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </div>
  );
};
