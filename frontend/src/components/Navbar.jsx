import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth, useCompare } from "@/App";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Menu,
  X,
  Home,
  MapPin,
  Building2,
  Castle,
  LayoutGrid,
  Heart,
  Calendar,
  GitCompare,
  User,
  Bell,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { AuthModal } from "@/components/AuthModal";

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { compareList } = useCompare();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const navLinks = [
    { label: "Home", href: "/", icon: Home },
    { label: "Locations", href: "/listings", icon: MapPin },
    { label: "Apartments", href: "/listings/apartment", icon: Building2 },
    { label: "Villas", href: "/listings/villa", icon: Castle },
    { label: "Plots", href: "/listings/plot", icon: LayoutGrid },
  ];

  const userMenuItems = [
    { label: "Shortlist", href: "/shortlist", icon: Heart },
    { label: "Site Visits", href: "/site-visits", icon: Calendar },
    { label: "Compare", href: "/compare", icon: GitCompare, badge: compareList.length },
    { label: "Profile", href: "/profile", icon: User },
  ];

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 glass-effect border-b border-propz-beige/50"
        data-testid="navbar"
      >
        <div className="container-propz">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
              <span className="text-2xl md:text-3xl font-display font-bold text-propz-maroon">
                Propz
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`font-body text-sm font-medium transition-colors hover:text-propz-maroon ${
                    isActive(link.href)
                      ? "text-propz-maroon"
                      : "text-propz-charcoal/70"
                  }`}
                  data-testid={`nav-${link.label.toLowerCase()}`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <>
                  {/* Notifications */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative hidden md:flex"
                    data-testid="notifications-btn"
                  >
                    <Bell className="h-5 w-5 text-propz-charcoal" />
                  </Button>

                  {/* User Menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className="flex items-center gap-2 px-2"
                        data-testid="user-menu-trigger"
                      >
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={user?.picture} />
                          <AvatarFallback className="bg-propz-maroon text-white text-sm">
                            {user?.name?.charAt(0) || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="hidden md:inline font-body text-sm font-medium text-propz-charcoal">
                          {user?.name?.split(" ")[0]}
                        </span>
                        <ChevronDown className="h-4 w-4 text-propz-charcoal/70" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      {userMenuItems.map((item) => (
                        <DropdownMenuItem
                          key={item.href}
                          onClick={() => navigate(item.href)}
                          className="cursor-pointer"
                          data-testid={`menu-${item.label.toLowerCase().replace(" ", "-")}`}
                        >
                          <item.icon className="h-4 w-4 mr-2" />
                          {item.label}
                          {item.badge > 0 && (
                            <Badge
                              variant="secondary"
                              className="ml-auto bg-propz-maroon text-white"
                            >
                              {item.badge}
                            </Badge>
                          )}
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={logout}
                        className="cursor-pointer text-red-600"
                        data-testid="logout-btn"
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <Button
                  onClick={() => setAuthModalOpen(true)}
                  className="btn-primary rounded-md"
                  data-testid="login-btn"
                >
                  Login
                </Button>
              )}

              {/* Mobile Menu Toggle */}
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    data-testid="mobile-menu-toggle"
                  >
                    {mobileOpen ? (
                      <X className="h-6 w-6" />
                    ) : (
                      <Menu className="h-6 w-6" />
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80 bg-propz-cream">
                  <div className="flex flex-col gap-6 mt-8">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        to={link.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 font-body text-lg font-medium transition-colors ${
                          isActive(link.href)
                            ? "text-propz-maroon"
                            : "text-propz-charcoal/70"
                        }`}
                      >
                        <link.icon className="h-5 w-5" />
                        {link.label}
                      </Link>
                    ))}

                    {isAuthenticated && (
                      <>
                        <div className="border-t border-propz-beige pt-6">
                          {userMenuItems.map((item) => (
                            <Link
                              key={item.href}
                              to={item.href}
                              onClick={() => setMobileOpen(false)}
                              className="flex items-center gap-3 font-body text-lg font-medium text-propz-charcoal/70 py-2"
                            >
                              <item.icon className="h-5 w-5" />
                              {item.label}
                              {item.badge > 0 && (
                                <Badge className="ml-auto bg-propz-maroon text-white">
                                  {item.badge}
                                </Badge>
                              )}
                            </Link>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation */}
      {isAuthenticated && (
        <div
          className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white border-t border-propz-beige/50 shadow-lg"
          data-testid="mobile-bottom-nav"
        >
          <div className="flex items-center justify-around h-16">
            <Link
              to="/"
              className={`flex flex-col items-center gap-1 ${
                isActive("/") ? "text-propz-maroon" : "text-propz-charcoal/60"
              }`}
            >
              <Home className="h-5 w-5" />
              <span className="text-xs font-body">Home</span>
            </Link>
            <Link
              to="/shortlist"
              className={`flex flex-col items-center gap-1 ${
                isActive("/shortlist")
                  ? "text-propz-maroon"
                  : "text-propz-charcoal/60"
              }`}
            >
              <Heart className="h-5 w-5" />
              <span className="text-xs font-body">Shortlist</span>
            </Link>
            <Link
              to="/site-visits"
              className={`flex flex-col items-center gap-1 ${
                isActive("/site-visits")
                  ? "text-propz-maroon"
                  : "text-propz-charcoal/60"
              }`}
            >
              <Calendar className="h-5 w-5" />
              <span className="text-xs font-body">Visits</span>
            </Link>
            <Link
              to="/profile"
              className={`flex flex-col items-center gap-1 ${
                isActive("/profile")
                  ? "text-propz-maroon"
                  : "text-propz-charcoal/60"
              }`}
            >
              <User className="h-5 w-5" />
              <span className="text-xs font-body">Profile</span>
            </Link>
          </div>
        </div>
      )}

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </>
  );
};
