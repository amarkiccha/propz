import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthModal } from "@/components/AuthModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  GitCompare,
  X,
  MapPin,
  Building2,
  Calendar,
  Check,
  Minus,
  ArrowRight,
} from "lucide-react";
import { API, useAuth, useCompare } from "@/App";
import axios from "axios";
import { toast } from "sonner";
import { motion } from "framer-motion";

export const ComparePage = () => {
  const { isAuthenticated } = useAuth();
  const { compareList, removeFromCompare, clearCompare } = useCompare();
  const navigate = useNavigate();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const formatPrice = (price) => {
    if (price >= 100) return `₹${(price / 100).toFixed(2)} Cr`;
    return `₹${price} L`;
  };

  const comparisonFields = [
    { key: "developer", label: "Developer" },
    { key: "property_type", label: "Property Type" },
    { key: "status", label: "Status" },
    { key: "price_range", label: "Price Range", custom: true },
    { key: "size_range", label: "Size (sq.ft)", custom: true },
    { key: "units_config", label: "Configurations", custom: true },
    { key: "total_units", label: "Total Units" },
    { key: "available_units", label: "Available Units" },
    { key: "possession_date", label: "Possession" },
    { key: "location", label: "Location" },
    { key: "amenities_count", label: "Amenities", custom: true },
  ];

  const getValue = (project, field) => {
    if (field.custom) {
      switch (field.key) {
        case "price_range":
          return `${formatPrice(project.price_min)} - ${formatPrice(project.price_max)}`;
        case "size_range":
          return `${project.size_min?.toLocaleString()} - ${project.size_max?.toLocaleString()}`;
        case "units_config":
          return project.units_config?.join(", ");
        case "amenities_count":
          return `${project.amenities?.length || 0} amenities`;
        default:
          return "-";
      }
    }
    return project[field.key] || "-";
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-propz-beige">
        <Navbar />
        <div className="pt-24 section-padding">
          <div className="container-propz">
            <Card className="card-luxury max-w-md mx-auto text-center py-16">
              <div className="w-20 h-20 bg-propz-maroon/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <GitCompare className="h-10 w-10 text-propz-maroon" />
              </div>
              <h2 className="font-display text-2xl font-bold text-propz-charcoal mb-4">
                Compare Properties
              </h2>
              <p className="font-body text-propz-charcoal/60 mb-8">
                Sign in to compare properties side by side.
              </p>
              <Button
                onClick={() => setAuthModalOpen(true)}
                className="btn-primary rounded-xl"
                data-testid="login-compare-btn"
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
    <div className="min-h-screen bg-propz-beige" data-testid="compare-page">
      <Navbar />

      <section className="pt-24 pb-8 bg-propz-cream">
        <div className="container-propz">
          <div className="flex items-center gap-2 text-sm font-body text-propz-charcoal/60 mb-6">
            <Link to="/" className="hover:text-propz-maroon">Home</Link>
            <span>/</span>
            <span className="text-propz-charcoal">Compare</span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-propz-charcoal">
                Compare Properties
              </h1>
              <p className="font-body text-propz-charcoal/60 mt-2">
                {compareList.length} of 4 properties selected
              </p>
            </div>
            {compareList.length > 0 && (
              <Button
                variant="outline"
                onClick={clearCompare}
                className="font-body rounded-xl"
                data-testid="clear-compare-btn"
              >
                Clear All
              </Button>
            )}
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-propz">
          {compareList.length === 0 ? (
            <Card className="card-luxury max-w-md mx-auto text-center py-16">
              <div className="w-20 h-20 bg-propz-maroon/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <GitCompare className="h-10 w-10 text-propz-maroon" />
              </div>
              <h2 className="font-display text-2xl font-bold text-propz-charcoal mb-4">
                No properties to compare
              </h2>
              <p className="font-body text-propz-charcoal/60 mb-8">
                Add 2-4 properties to compare them side by side.
              </p>
              <Link to="/listings">
                <Button className="btn-primary rounded-xl">
                  Browse Properties <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </Card>
          ) : compareList.length === 1 ? (
            <Card className="card-luxury max-w-md mx-auto text-center py-16">
              <div className="w-20 h-20 bg-propz-gold/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <GitCompare className="h-10 w-10 text-propz-gold" />
              </div>
              <h2 className="font-display text-2xl font-bold text-propz-charcoal mb-4">
                Add more properties
              </h2>
              <p className="font-body text-propz-charcoal/60 mb-8">
                Add at least one more property to start comparison.
              </p>
              <Link to="/listings">
                <Button className="btn-primary rounded-xl">
                  Add More Properties
                </Button>
              </Link>
            </Card>
          ) : (
            <Card className="card-luxury overflow-hidden">
              {/* Project Headers */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 p-6 bg-propz-beige/50">
                <div className="hidden md:block" />
                {compareList.map((project) => (
                  <div key={project.project_id} className="relative">
                    <button
                      onClick={() => removeFromCompare(project.project_id)}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center z-10"
                      data-testid={`remove-compare-${project.project_id}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <Link to={`/project/${project.slug}`}>
                      <div className="aspect-video rounded-xl overflow-hidden mb-3">
                        <img
                          src={project.images?.[0]}
                          alt={project.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="label-style text-xs mb-1">{project.developer}</p>
                      <h3 className="font-display text-lg font-semibold text-propz-charcoal hover:text-propz-maroon">
                        {project.name}
                      </h3>
                      <p className="font-body text-sm text-propz-charcoal/60 flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {project.area}
                      </p>
                    </Link>
                  </div>
                ))}
              </div>

              {/* Comparison Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableBody>
                    {comparisonFields.map((field) => (
                      <TableRow key={field.key}>
                        <TableCell className="font-body font-medium text-propz-charcoal bg-propz-beige/30 w-48">
                          {field.label}
                        </TableCell>
                        {compareList.map((project) => (
                          <TableCell
                            key={project.project_id}
                            className="font-body text-propz-charcoal/80"
                          >
                            {getValue(project, field)}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Amenities Comparison */}
              <div className="p-6 border-t border-propz-beige">
                <h3 className="font-display text-lg font-semibold text-propz-charcoal mb-4">
                  Amenities Comparison
                </h3>
                <div className="space-y-2">
                  {/* Get all unique amenities */}
                  {Array.from(
                    new Set(compareList.flatMap((p) => p.amenities || []))
                  )
                    .slice(0, 15)
                    .map((amenity) => (
                      <div
                        key={amenity}
                        className="grid grid-cols-5 gap-4 py-2 border-b border-propz-beige/50"
                      >
                        <span className="font-body text-sm text-propz-charcoal/70">
                          {amenity}
                        </span>
                        {compareList.map((project) => (
                          <span
                            key={project.project_id}
                            className="flex justify-center"
                          >
                            {project.amenities?.includes(amenity) ? (
                              <Check className="h-5 w-5 text-green-500" />
                            ) : (
                              <Minus className="h-5 w-5 text-propz-charcoal/20" />
                            )}
                          </span>
                        ))}
                      </div>
                    ))}
                </div>
              </div>
            </Card>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};
