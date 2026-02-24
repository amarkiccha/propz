import { Link } from "react-router-dom";
import { MapPin, Phone, Mail, Instagram, Facebook, Linkedin, Twitter } from "lucide-react";

export const Footer = () => {
  const locations = [
    "Whitefield",
    "Sarjapur",
    "Electronic City",
    "Bellandur",
    "Marathahalli",
    "HSR Layout",
    "Hebbal",
    "Yelahanka",
    "Devanahalli",
    "Kanakapura Road",
    "Bannerghatta Road",
  ];

  return (
    <footer className="bg-propz-charcoal text-white" data-testid="footer">
      <div className="container-propz section-padding">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <h3 className="text-3xl font-display font-bold text-white mb-4">Propz</h3>
            <p className="font-body text-white/70 mb-6">
              Your trusted partner for finding the perfect property in Bengaluru.
              Discover premium apartments, villas, and plots.
            </p>
            <div className="flex gap-4">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-propz-maroon transition-colors"
                data-testid="social-instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-propz-maroon transition-colors"
                data-testid="social-facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-propz-maroon transition-colors"
                data-testid="social-linkedin"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-propz-maroon transition-colors"
                data-testid="social-twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Locations */}
          <div>
            <h4 className="font-display text-xl font-semibold mb-6">Locations</h4>
            <ul className="space-y-3">
              {locations.slice(0, 6).map((loc) => (
                <li key={loc}>
                  <Link
                    to={`/locations/${loc.toLowerCase().replace(" ", "-")}`}
                    className="font-body text-white/70 hover:text-propz-gold transition-colors flex items-center gap-2"
                  >
                    <MapPin className="h-4 w-4" />
                    {loc}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* More Locations */}
          <div>
            <h4 className="font-display text-xl font-semibold mb-6">More Areas</h4>
            <ul className="space-y-3">
              {locations.slice(6).map((loc) => (
                <li key={loc}>
                  <Link
                    to={`/locations/${loc.toLowerCase().replace(" ", "-")}`}
                    className="font-body text-white/70 hover:text-propz-gold transition-colors flex items-center gap-2"
                  >
                    <MapPin className="h-4 w-4" />
                    {loc}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-xl font-semibold mb-6">Contact Us</h4>
            <ul className="space-y-4">
              <li>
                <a
                  href="tel:+919876543210"
                  className="font-body text-white/70 hover:text-propz-gold transition-colors flex items-center gap-3"
                >
                  <Phone className="h-5 w-5" />
                  +91 98765 43210
                </a>
              </li>
              <li>
                <a
                  href="mailto:hello@propz.in"
                  className="font-body text-white/70 hover:text-propz-gold transition-colors flex items-center gap-3"
                >
                  <Mail className="h-5 w-5" />
                  hello@propz.in
                </a>
              </li>
              <li className="font-body text-white/70 flex items-start gap-3">
                <MapPin className="h-5 w-5 flex-shrink-0 mt-1" />
                <span>
                  123 Brigade Road,
                  <br />
                  Bengaluru 560001
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-body text-sm text-white/60">
            © 2026 Propz. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link
              to="/privacy"
              className="font-body text-sm text-white/60 hover:text-white transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="font-body text-sm text-white/60 hover:text-white transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              to="/admin/login"
              className="font-body text-sm text-white/60 hover:text-white transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
