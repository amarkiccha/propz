import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, useCompare } from "@/App";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  MapPin,
  Bed,
  Square,
  Building2,
  GitCompare,
  Check,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AuthModal } from "@/components/AuthModal";
import { motion } from "framer-motion";

export const PropertyCard = ({ project, onShortlist, isShortlisted = false }) => {
  const { isAuthenticated } = useAuth();
  const { compareList, addToCompare, removeFromCompare } = useCompare();
  const navigate = useNavigate();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [shortlisted, setShortlisted] = useState(isShortlisted);

  const isInCompare = compareList.find((p) => p.project_id === project.project_id);

  const formatPrice = (price) => {
    if (price >= 100) {
      return `${(price / 100).toFixed(2)} Cr`;
    }
    return `${price} L`;
  };

  const handleShortlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      setAuthModalOpen(true);
      return;
    }

    if (onShortlist) {
      const success = await onShortlist(project.project_id, !shortlisted);
      if (success) {
        setShortlisted(!shortlisted);
      }
    }
  };

  const handleCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();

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

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Link to={`/project/${project.slug}`} data-testid={`property-card-${project.project_id}`}>
          <Card className="card-luxury overflow-hidden group cursor-pointer">
            {/* Image */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <img
                src={project.images?.[0] || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800"}
                alt={project.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />

              {/* Status Badge */}
              <Badge
                className={`absolute top-4 left-4 ${getStatusColor(project.status)} text-white font-body`}
              >
                {project.status}
              </Badge>

              {/* Actions */}
              <div className="absolute top-4 right-4 flex gap-2">
                <Button
                  variant="secondary"
                  size="icon"
                  className={`h-9 w-9 rounded-full ${
                    shortlisted
                      ? "bg-propz-maroon text-white"
                      : "bg-white/90 text-propz-charcoal hover:bg-white"
                  }`}
                  onClick={handleShortlist}
                  data-testid={`shortlist-btn-${project.project_id}`}
                >
                  <Heart
                    className={`h-4 w-4 ${shortlisted ? "fill-current" : ""}`}
                  />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className={`h-9 w-9 rounded-full ${
                    isInCompare
                      ? "bg-propz-gold text-white"
                      : "bg-white/90 text-propz-charcoal hover:bg-white"
                  }`}
                  onClick={handleCompare}
                  data-testid={`compare-btn-${project.project_id}`}
                >
                  {isInCompare ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <GitCompare className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="pt-5">
              {/* Developer */}
              <p className="label-style text-xs mb-2">{project.developer}</p>

              {/* Name */}
              <h3 className="font-display text-xl font-semibold text-propz-charcoal mb-2 group-hover:text-propz-maroon transition-colors">
                {project.name}
              </h3>

              {/* Location */}
              <div className="flex items-center gap-1 text-propz-charcoal/60 mb-4">
                <MapPin className="h-4 w-4" />
                <span className="font-body text-sm">{project.location}</span>
              </div>

              {/* Details */}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1 text-propz-charcoal/70">
                  <Bed className="h-4 w-4" />
                  <span className="font-body text-sm">
                    {project.units_config?.join(", ") || "N/A"}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-propz-charcoal/70">
                  <Square className="h-4 w-4" />
                  <span className="font-body text-sm">
                    {project.size_min?.toLocaleString()} - {project.size_max?.toLocaleString()} sq.ft
                  </span>
                </div>
              </div>

              {/* Price */}
              <div className="flex items-center justify-between pt-4 border-t border-propz-beige">
                <div>
                  <p className="font-body text-xs text-propz-charcoal/60 uppercase tracking-wider">
                    Starting from
                  </p>
                  <p className="font-display text-xl font-bold text-propz-maroon">
                    ₹{formatPrice(project.price_min)}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-propz-charcoal/60">
                  <Building2 className="h-4 w-4" />
                  <span className="font-body text-sm">{project.property_type}</span>
                </div>
              </div>
            </div>
          </Card>
        </Link>
      </motion.div>

      <AuthModal
        open={authModalOpen}
        onOpenChange={setAuthModalOpen}
        redirectPath={`/project/${project.slug}`}
      />
    </>
  );
};
