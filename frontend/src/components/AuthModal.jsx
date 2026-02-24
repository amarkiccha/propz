import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, API } from "@/App";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Phone, Mail, Loader2 } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

export const AuthModal = ({ open, onOpenChange, redirectPath = null }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState("phone"); // phone, otp
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoCode, setDemoCode] = useState(null);

  const handleSendOTP = async () => {
    if (!phone || phone.length < 10) {
      toast.error("Please enter a valid phone number");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/send-otp`, {
        phone: phone.startsWith("+91") ? phone : `+91${phone}`,
      });
      
      if (response.data.demo_code) {
        setDemoCode(response.data.demo_code);
        toast.info(`Demo mode: Use code ${response.data.demo_code}`);
      } else {
        toast.success("OTP sent to your phone");
      }
      setStep("otp");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      toast.error("Please enter the 6-digit OTP");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/verify-otp`, {
        phone: phone.startsWith("+91") ? phone : `+91${phone}`,
        code: otp,
      });

      if (response.data.valid) {
        await login(response.data.token, response.data.user);
        toast.success(`Welcome, ${response.data.user.name}!`);
        onOpenChange(false);
        if (redirectPath) {
          navigate(redirectPath);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + (redirectPath || "/");
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const resetState = () => {
    setStep("phone");
    setPhone("");
    setOtp("");
    setDemoCode(null);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) resetState();
        onOpenChange(isOpen);
      }}
    >
      <DialogContent className="sm:max-w-md bg-propz-cream" data-testid="auth-modal">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-propz-charcoal">
            {step === "phone" ? "Welcome to Propz" : "Verify OTP"}
          </DialogTitle>
          <DialogDescription className="font-body text-propz-charcoal/70">
            {step === "phone"
              ? "Sign in to save properties and schedule visits"
              : `Enter the 6-digit code sent to ${phone}`}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6">
          {step === "phone" ? (
            <div className="space-y-6">
              {/* Phone Input */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="font-body text-propz-charcoal">
                  Phone Number
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-propz-charcoal/60 font-body">
                    +91
                  </span>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    className="pl-12 h-12 font-body bg-white border-propz-beige"
                    data-testid="phone-input"
                  />
                </div>
              </div>

              <Button
                onClick={handleSendOTP}
                disabled={loading || phone.length < 10}
                className="w-full btn-primary h-12 rounded-lg"
                data-testid="send-otp-btn"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Phone className="h-5 w-5 mr-2" />
                    Send OTP
                  </>
                )}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-propz-beige" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-propz-cream px-2 text-propz-charcoal/60 font-body">
                    Or continue with
                  </span>
                </div>
              </div>

              <Button
                variant="outline"
                onClick={handleGoogleLogin}
                className="w-full h-12 border-propz-beige hover:bg-white rounded-lg font-body"
                data-testid="google-login-btn"
              >
                <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {demoCode && (
                <div className="p-3 bg-propz-maroon/10 rounded-lg text-center">
                  <p className="text-sm font-body text-propz-maroon">
                    Demo Mode: Use code <strong>{demoCode}</strong>
                  </p>
                </div>
              )}

              <div className="flex justify-center">
                <InputOTP
                  maxLength={6}
                  value={otp}
                  onChange={setOtp}
                  data-testid="otp-input"
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} className="h-12 w-12 text-lg" />
                    <InputOTPSlot index={1} className="h-12 w-12 text-lg" />
                    <InputOTPSlot index={2} className="h-12 w-12 text-lg" />
                    <InputOTPSlot index={3} className="h-12 w-12 text-lg" />
                    <InputOTPSlot index={4} className="h-12 w-12 text-lg" />
                    <InputOTPSlot index={5} className="h-12 w-12 text-lg" />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              <Button
                onClick={handleVerifyOTP}
                disabled={loading || otp.length !== 6}
                className="w-full btn-primary h-12 rounded-lg"
                data-testid="verify-otp-btn"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  "Verify & Login"
                )}
              </Button>

              <Button
                variant="ghost"
                onClick={() => setStep("phone")}
                className="w-full font-body text-propz-charcoal/70"
                data-testid="back-btn"
              >
                Change phone number
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
