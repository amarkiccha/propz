import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthModal } from "@/components/AuthModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Calendar as CalendarIcon,
  MapPin,
  Clock,
  Plus,
  X,
  Route,
  Navigation,
  Check,
  Loader2,
} from "lucide-react";
import { API, useAuth } from "@/App";
import axios from "axios";
import { toast } from "sonner";
import { format } from "date-fns";
import { motion } from "framer-motion";

export const SiteVisitPage = () => {
  const { isAuthenticated, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [visits, setVisits] = useState([]);
  const [shortlistedProjects, setShortlistedProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  // Booking form state
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [selectedDate, setSelectedDate] = useState(undefined);
  const [selectedTime, setSelectedTime] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [routeModalOpen, setRouteModalOpen] = useState(false);
  const [activeVisit, setActiveVisit] = useState(null);

  const timeSlots = [
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "2:00 PM",
    "3:00 PM",
    "4:00 PM",
    "5:00 PM",
  ];

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      fetchData();
    } else if (!authLoading && !isAuthenticated) {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("propz_token");
      const [visitsRes, shortlistRes] = await Promise.all([
        axios.get(`${API}/user/site-visits`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API}/user/shortlist`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      setVisits(visitsRes.data.visits || []);
      setShortlistedProjects(shortlistRes.data.projects || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookVisit = async () => {
    if (selectedProjects.length === 0) {
      toast.error("Please select at least one project");
      return;
    }
    if (!selectedDate) {
      toast.error("Please select a date");
      return;
    }
    if (!selectedTime) {
      toast.error("Please select a time");
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem("propz_token");
      await axios.post(
        `${API}/user/site-visits`,
        {
          projects: selectedProjects,
          visit_date: format(selectedDate, "yyyy-MM-dd"),
          visit_time: selectedTime,
          notes: notes,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Site visit scheduled successfully!");
      setBookingOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to schedule visit");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelVisit = async (visitId) => {
    try {
      const token = localStorage.getItem("propz_token");
      await axios.delete(`${API}/user/site-visits/${visitId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Visit cancelled");
      fetchData();
    } catch (error) {
      toast.error("Failed to cancel visit");
    }
  };

  const resetForm = () => {
    setSelectedProjects([]);
    setSelectedDate(undefined);
    setSelectedTime("");
    setNotes("");
  };

  const toggleProject = (projectId) => {
    if (selectedProjects.includes(projectId)) {
      setSelectedProjects(selectedProjects.filter((id) => id !== projectId));
    } else if (selectedProjects.length < 4) {
      setSelectedProjects([...selectedProjects, projectId]);
    } else {
      toast.error("Maximum 4 projects per visit");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-500";
      case "completed":
        return "bg-green-500";
      case "cancelled":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-propz-beige">
        <Navbar />
        <div className="pt-24 container-propz">
          <div className="animate-pulse">
            <div className="h-10 bg-propz-cream rounded w-48 mb-8" />
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-propz-cream rounded-3xl" />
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
                <CalendarIcon className="h-10 w-10 text-propz-maroon" />
              </div>
              <h2 className="font-display text-2xl font-bold text-propz-charcoal mb-4">
                Plan Your Site Visits
              </h2>
              <p className="font-body text-propz-charcoal/60 mb-8">
                Sign in to schedule visits and explore properties in person.
              </p>
              <Button
                onClick={() => setAuthModalOpen(true)}
                className="btn-primary rounded-xl"
                data-testid="login-visits-btn"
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
    <div className="min-h-screen bg-propz-beige" data-testid="site-visit-page">
      <Navbar />

      <section className="pt-24 pb-8 bg-propz-cream">
        <div className="container-propz">
          <div className="flex items-center gap-2 text-sm font-body text-propz-charcoal/60 mb-6">
            <Link to="/" className="hover:text-propz-maroon">Home</Link>
            <span>/</span>
            <span className="text-propz-charcoal">Site Visits</span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-propz-charcoal">
                Site Visits
              </h1>
              <p className="font-body text-propz-charcoal/60 mt-2">
                Schedule and manage your property visits
              </p>
            </div>
            <Button
              onClick={() => setBookingOpen(true)}
              className="btn-primary rounded-xl"
              data-testid="book-visit-btn"
            >
              <Plus className="h-5 w-5 mr-2" />
              Book Visit
            </Button>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-propz">
          {visits.length === 0 ? (
            <Card className="card-luxury max-w-md mx-auto text-center py-16">
              <div className="w-20 h-20 bg-propz-maroon/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <CalendarIcon className="h-10 w-10 text-propz-maroon" />
              </div>
              <h2 className="font-display text-2xl font-bold text-propz-charcoal mb-4">
                No visits scheduled
              </h2>
              <p className="font-body text-propz-charcoal/60 mb-8">
                Book a site visit to explore properties in person.
              </p>
              <Button
                onClick={() => setBookingOpen(true)}
                className="btn-primary rounded-xl"
              >
                <Plus className="h-5 w-5 mr-2" />
                Book Your First Visit
              </Button>
            </Card>
          ) : (
            <div className="space-y-6">
              {visits.map((visit) => (
                <motion.div
                  key={visit.visit_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card className="card-luxury" data-testid={`visit-card-${visit.visit_id}`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-propz-maroon/10 flex items-center justify-center">
                          <CalendarIcon className="h-7 w-7 text-propz-maroon" />
                        </div>
                        <div>
                          <div className="flex items-center gap-3">
                            <h3 className="font-display text-xl font-semibold text-propz-charcoal">
                              {format(new Date(visit.visit_date), "EEEE, MMM d, yyyy")}
                            </h3>
                            <Badge className={`${getStatusColor(visit.status)} text-white`}>
                              {visit.status}
                            </Badge>
                          </div>
                          <p className="font-body text-propz-charcoal/60 flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {visit.visit_time}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setActiveVisit(visit);
                            setRouteModalOpen(true);
                          }}
                          className="font-body rounded-xl"
                          data-testid={`view-route-${visit.visit_id}`}
                        >
                          <Route className="h-4 w-4 mr-2" />
                          View Route
                        </Button>
                        {visit.status === "scheduled" && (
                          <Button
                            variant="outline"
                            onClick={() => handleCancelVisit(visit.visit_id)}
                            className="text-red-500 border-red-200 hover:bg-red-50 font-body rounded-xl"
                            data-testid={`cancel-visit-${visit.visit_id}`}
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Route Order */}
                    <div className="space-y-3">
                      {visit.route_order?.map((stop, idx) => (
                        <div
                          key={stop.project_id}
                          className="flex items-center gap-4 p-4 bg-propz-beige/50 rounded-xl"
                        >
                          <div className="w-8 h-8 rounded-full bg-propz-maroon text-white flex items-center justify-center font-body font-semibold">
                            {idx + 1}
                          </div>
                          <div className="flex-1">
                            <Link
                              to={`/project/${stop.project_id}`}
                              className="font-body font-medium text-propz-charcoal hover:text-propz-maroon"
                            >
                              {stop.project_name}
                            </Link>
                            <p className="font-body text-sm text-propz-charcoal/60 flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {stop.location}
                            </p>
                          </div>
                          {idx < visit.route_order.length - 1 && (
                            <Badge variant="outline" className="font-body">
                              <Navigation className="h-3 w-3 mr-1" />
                              Next stop
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>

                    {visit.notes && (
                      <div className="mt-4 p-4 bg-propz-gold/10 rounded-xl">
                        <p className="font-body text-sm text-propz-charcoal/70">
                          <strong>Notes:</strong> {visit.notes}
                        </p>
                      </div>
                    )}
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Book Visit Modal */}
      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogContent className="max-w-2xl bg-propz-cream" data-testid="book-visit-modal">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Book Site Visit</DialogTitle>
            <DialogDescription className="font-body">
              Select properties, date and time for your visit.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            {/* Project Selection */}
            <div>
              <label className="font-body text-sm font-medium text-propz-charcoal mb-2 block">
                Select Projects (max 4)
              </label>
              {shortlistedProjects.length === 0 ? (
                <div className="p-4 bg-propz-beige/50 rounded-xl text-center">
                  <p className="font-body text-propz-charcoal/60 mb-2">
                    No shortlisted projects
                  </p>
                  <Link to="/listings">
                    <Button variant="outline" size="sm" className="font-body">
                      Browse Properties
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-48 overflow-y-auto">
                  {shortlistedProjects.map((project) => (
                    <div
                      key={project.project_id}
                      onClick={() => toggleProject(project.project_id)}
                      className={`p-3 rounded-xl cursor-pointer border-2 transition-colors ${
                        selectedProjects.includes(project.project_id)
                          ? "border-propz-maroon bg-propz-maroon/5"
                          : "border-propz-beige hover:border-propz-maroon/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            selectedProjects.includes(project.project_id)
                              ? "border-propz-maroon bg-propz-maroon"
                              : "border-propz-charcoal/30"
                          }`}
                        >
                          {selectedProjects.includes(project.project_id) && (
                            <Check className="h-3 w-3 text-white" />
                          )}
                        </div>
                        <div>
                          <p className="font-body font-medium text-propz-charcoal text-sm">
                            {project.name}
                          </p>
                          <p className="font-body text-xs text-propz-charcoal/60">
                            {project.area}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Date Selection */}
            <div>
              <label className="font-body text-sm font-medium text-propz-charcoal mb-2 block">
                Select Date
              </label>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                disabled={(date) => date < new Date()}
                className="rounded-xl border border-propz-beige"
                data-testid="visit-calendar"
              />
            </div>

            {/* Time Selection */}
            <div>
              <label className="font-body text-sm font-medium text-propz-charcoal mb-2 block">
                Select Time
              </label>
              <Select value={selectedTime} onValueChange={setSelectedTime}>
                <SelectTrigger className="h-12 bg-white" data-testid="time-select">
                  <SelectValue placeholder="Choose a time slot" />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((time) => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Notes */}
            <div>
              <label className="font-body text-sm font-medium text-propz-charcoal mb-2 block">
                Notes (optional)
              </label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any specific requirements or questions..."
                className="bg-white resize-none"
                data-testid="visit-notes"
              />
            </div>

            <Button
              onClick={handleBookVisit}
              disabled={submitting || selectedProjects.length === 0}
              className="w-full btn-primary h-12 rounded-xl"
              data-testid="confirm-booking-btn"
            >
              {submitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <Check className="h-5 w-5 mr-2" />
                  Confirm Booking
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Route Modal */}
      <Dialog open={routeModalOpen} onOpenChange={setRouteModalOpen}>
        <DialogContent className="max-w-lg bg-propz-cream" data-testid="route-modal">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Visit Route</DialogTitle>
            <DialogDescription className="font-body">
              Your optimized visit route
            </DialogDescription>
          </DialogHeader>

          {activeVisit && (
            <div className="space-y-4 mt-4">
              {activeVisit.route_order?.map((stop, idx) => (
                <div
                  key={stop.project_id}
                  className="relative pl-8"
                >
                  {idx < activeVisit.route_order.length - 1 && (
                    <div className="absolute left-3 top-10 bottom-0 w-0.5 bg-propz-maroon/20" />
                  )}
                  <div className="absolute left-0 top-1 w-7 h-7 rounded-full bg-propz-maroon text-white flex items-center justify-center font-body text-sm font-semibold">
                    {idx + 1}
                  </div>
                  <div className="p-4 bg-white rounded-xl">
                    <h4 className="font-body font-medium text-propz-charcoal">
                      {stop.project_name}
                    </h4>
                    <p className="font-body text-sm text-propz-charcoal/60 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {stop.location}
                    </p>
                    <p className="font-body text-xs text-propz-charcoal/40 mt-1">
                      {stop.latitude?.toFixed(4)}, {stop.longitude?.toFixed(4)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};
