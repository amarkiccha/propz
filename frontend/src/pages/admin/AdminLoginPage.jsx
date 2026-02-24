import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { API } from "@/App";
import axios from "axios";
import { toast } from "sonner";

export const AdminLoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error("Please enter email and password");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/admin/login`, {
        email,
        password,
      });

      if (response.data.token) {
        localStorage.setItem("propz_admin_token", response.data.token);
        toast.success(`Welcome, ${response.data.admin.name}!`);
        navigate("/admin");
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-propz-charcoal flex items-center justify-center p-4"
      data-testid="admin-login-page"
    >
      <Card className="w-full max-w-md p-8 bg-propz-cream">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold text-propz-maroon mb-2">
            Propz Admin
          </h1>
          <p className="font-body text-propz-charcoal/60">
            Sign in to manage your platform
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="font-body text-propz-charcoal">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="admin@propz.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 bg-white font-body"
              data-testid="admin-email-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="font-body text-propz-charcoal">
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 bg-white font-body pr-12"
                data-testid="admin-password-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-propz-charcoal/50 hover:text-propz-charcoal"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-12 btn-primary rounded-xl"
            data-testid="admin-login-btn"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              "Sign In"
            )}
          </Button>
        </form>

        <p className="mt-6 text-center font-body text-sm text-propz-charcoal/50">
          Default: admin@propz.in / Propz@2026
        </p>
      </Card>
    </div>
  );
};
