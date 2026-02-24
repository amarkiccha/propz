import { useState, useEffect } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PropertyCard } from "@/components/PropertyCard";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  Search,
  SlidersHorizontal,
  X,
  MapPin,
  Building2,
  Castle,
  LayoutGrid,
} from "lucide-react";
import { API } from "@/App";
import axios from "axios";
import { toast } from "sonner";
import { motion } from "framer-motion";

export const ListingsPage = () => {
  const { type, area } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [projects, setProjects] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Filter states
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [selectedArea, setSelectedArea] = useState(area?.replace(/-/g, " ") || "");
  const [selectedType, setSelectedType] = useState(type || "");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [priceRange, setPriceRange] = useState([0, 500]);

  useEffect(() => {
    fetchProjects();
    fetchAreas();
  }, [selectedArea, selectedType, selectedStatus, priceRange]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (selectedArea) params.append("area", selectedArea);
      if (selectedType) params.append("property_type", selectedType);
      if (selectedStatus) params.append("status", selectedStatus);
      if (priceRange[0] > 0) params.append("min_price", priceRange[0]);
      if (priceRange[1] < 500) params.append("max_price", priceRange[1]);

      const response = await axios.get(`${API}/projects?${params.toString()}`);
      setProjects(response.data.projects || []);
      setTotal(response.data.total || 0);
    } catch (error) {
      console.error("Error fetching projects:", error);
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  const fetchAreas = async () => {
    try {
      const response = await axios.get(`${API}/projects/areas`);
      setAreas(response.data.areas || []);
    } catch (error) {
      console.error("Error fetching areas:", error);
    }
  };

  const handleSearch = () => {
    fetchProjects();
  };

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

  const clearFilters = () => {
    setSearch("");
    setSelectedArea("");
    setSelectedType("");
    setSelectedStatus("");
    setPriceRange([0, 500]);
  };

  const getPageTitle = () => {
    if (type) {
      return `${type.charAt(0).toUpperCase() + type.slice(1)}s in Bengaluru`;
    }
    if (area) {
      return `Properties in ${area.replace(/-/g, " ")}`;
    }
    return "All Properties";
  };

  const activeFiltersCount = [
    selectedArea,
    selectedType,
    selectedStatus,
    priceRange[0] > 0 || priceRange[1] < 500,
  ].filter(Boolean).length;

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Area Filter */}
      <div>
        <label className="font-body text-sm font-medium text-propz-charcoal mb-2 block">
          Location
        </label>
        <Select value={selectedArea} onValueChange={(val) => setSelectedArea(val === "all" ? "" : val)}>
          <SelectTrigger className="h-12 bg-white" data-testid="area-filter">
            <SelectValue placeholder="All Locations" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Locations</SelectItem>
            {areas.map((a) => (
              <SelectItem key={a} value={a}>
                {a}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Property Type Filter */}
      <div>
        <label className="font-body text-sm font-medium text-propz-charcoal mb-2 block">
          Property Type
        </label>
        <Select value={selectedType} onValueChange={(val) => setSelectedType(val === "all" ? "" : val)}>
          <SelectTrigger className="h-12 bg-white" data-testid="type-filter">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Apartment">Apartments</SelectItem>
            <SelectItem value="Villa">Villas</SelectItem>
            <SelectItem value="Plot">Plots</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Status Filter */}
      <div>
        <label className="font-body text-sm font-medium text-propz-charcoal mb-2 block">
          Status
        </label>
        <Select value={selectedStatus} onValueChange={(val) => setSelectedStatus(val === "all" ? "" : val)}>
          <SelectTrigger className="h-12 bg-white" data-testid="status-filter">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Ready to Move">Ready to Move</SelectItem>
            <SelectItem value="Under Construction">Under Construction</SelectItem>
            <SelectItem value="Upcoming">Upcoming</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Price Range Filter */}
      <div>
        <label className="font-body text-sm font-medium text-propz-charcoal mb-4 block">
          Price Range (in Lakhs)
        </label>
        <Slider
          value={priceRange}
          onValueChange={setPriceRange}
          max={500}
          step={10}
          className="mb-4"
          data-testid="price-slider"
        />
        <div className="flex justify-between font-body text-sm text-propz-charcoal/70">
          <span>₹{priceRange[0]}L</span>
          <span>₹{priceRange[1]}L+</span>
        </div>
      </div>

      {/* Clear Filters */}
      <Button
        variant="outline"
        onClick={clearFilters}
        className="w-full h-12 font-body"
        data-testid="clear-filters-btn"
      >
        Clear All Filters
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-propz-beige">
      <Navbar />

      {/* Header */}
      <section className="pt-24 pb-8 bg-propz-cream" data-testid="listings-header">
        <div className="container-propz">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm font-body text-propz-charcoal/60 mb-6">
            <Link to="/" className="hover:text-propz-maroon">
              Home
            </Link>
            <span>/</span>
            <span className="text-propz-charcoal">Listings</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-propz-charcoal">
                {getPageTitle()}
              </h1>
              <p className="font-body text-propz-charcoal/60 mt-2">
                {total} properties found
              </p>
            </div>

            {/* Search */}
            <div className="flex gap-3">
              <div className="relative flex-1 md:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-propz-charcoal/50" />
                <Input
                  type="text"
                  placeholder="Search properties..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="h-12 pl-12 pr-4 rounded-xl border-propz-beige bg-white font-body"
                  data-testid="listings-search-input"
                />
              </div>
              <Button
                onClick={handleSearch}
                className="h-12 px-6 btn-primary rounded-xl"
                data-testid="listings-search-btn"
              >
                Search
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="section-padding">
        <div className="container-propz">
          <div className="flex gap-8">
            {/* Desktop Filters */}
            <aside className="hidden lg:block w-72 flex-shrink-0">
              <div className="sticky top-24 bg-propz-cream rounded-3xl p-6">
                <h3 className="font-display text-xl font-semibold text-propz-charcoal mb-6">
                  Filters
                </h3>
                <FilterContent />
              </div>
            </aside>

            {/* Mobile Filters */}
            <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  className="lg:hidden fixed bottom-24 left-4 z-40 h-12 px-4 rounded-full shadow-lg bg-white"
                  data-testid="mobile-filters-btn"
                >
                  <SlidersHorizontal className="h-5 w-5 mr-2" />
                  Filters
                  {activeFiltersCount > 0 && (
                    <Badge className="ml-2 bg-propz-maroon text-white">
                      {activeFiltersCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 bg-propz-cream">
                <SheetHeader>
                  <SheetTitle className="font-display text-xl">Filters</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <FilterContent />
                </div>
              </SheetContent>
            </Sheet>

            {/* Projects Grid */}
            <div className="flex-1">
              {/* Active Filters */}
              {activeFiltersCount > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {selectedArea && (
                    <Badge
                      variant="secondary"
                      className="px-3 py-1 bg-propz-maroon/10 text-propz-maroon"
                    >
                      <MapPin className="h-3 w-3 mr-1" />
                      {selectedArea}
                      <X
                        className="h-3 w-3 ml-2 cursor-pointer"
                        onClick={() => setSelectedArea("")}
                      />
                    </Badge>
                  )}
                  {selectedType && (
                    <Badge
                      variant="secondary"
                      className="px-3 py-1 bg-propz-maroon/10 text-propz-maroon"
                    >
                      {selectedType === "Apartment" && <Building2 className="h-3 w-3 mr-1" />}
                      {selectedType === "Villa" && <Castle className="h-3 w-3 mr-1" />}
                      {selectedType === "Plot" && <LayoutGrid className="h-3 w-3 mr-1" />}
                      {selectedType}
                      <X
                        className="h-3 w-3 ml-2 cursor-pointer"
                        onClick={() => setSelectedType("")}
                      />
                    </Badge>
                  )}
                  {selectedStatus && (
                    <Badge
                      variant="secondary"
                      className="px-3 py-1 bg-propz-maroon/10 text-propz-maroon"
                    >
                      {selectedStatus}
                      <X
                        className="h-3 w-3 ml-2 cursor-pointer"
                        onClick={() => setSelectedStatus("")}
                      />
                    </Badge>
                  )}
                </div>
              )}

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div
                      key={i}
                      className="bg-propz-cream animate-pulse rounded-3xl h-96"
                    />
                  ))}
                </div>
              ) : projects.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-24 h-24 bg-propz-cream rounded-full flex items-center justify-center mx-auto mb-6">
                    <Building2 className="h-12 w-12 text-propz-charcoal/30" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-propz-charcoal mb-2">
                    No properties found
                  </h3>
                  <p className="font-body text-propz-charcoal/60 mb-6">
                    Try adjusting your filters or search criteria
                  </p>
                  <Button onClick={clearFilters} className="btn-primary rounded-xl">
                    Clear Filters
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                  {projects.map((project) => (
                    <PropertyCard
                      key={project.project_id}
                      project={project}
                      onShortlist={handleShortlist}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton projectName="properties" fixed />
    </div>
  );
};
