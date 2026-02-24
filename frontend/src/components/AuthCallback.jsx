import { useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth, API } from "@/App";
import axios from "axios";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export const AuthCallback = () => {
  const { login, checkAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const hasProcessed = useRef(false);

  useEffect(() => {
    // Prevent double processing in StrictMode
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processAuth = async () => {
      const hash = location.hash;
      const sessionIdMatch = hash.match(/session_id=([^&]+)/);

      if (!sessionIdMatch) {
        navigate("/");
        return;
      }

      const sessionId = sessionIdMatch[1];

      try {
        const response = await axios.post(`${API}/auth/session`, {
          session_id: sessionId,
        });

        if (response.data.token && response.data.user) {
          await login(response.data.token, response.data.user);
          toast.success(`Welcome, ${response.data.user.name}!`);
          
          // Clear the hash and navigate
          window.history.replaceState(null, "", window.location.pathname);
          navigate("/");
        }
      } catch (error) {
        console.error("Auth callback error:", error);
        toast.error("Authentication failed. Please try again.");
        navigate("/");
      }
    };

    processAuth();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-propz-beige">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin text-propz-maroon mx-auto mb-4" />
        <p className="font-body text-propz-charcoal">Completing sign in...</p>
      </div>
    </div>
  );
};
