import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, addDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { X } from "lucide-react";
import authBrandImage from "@/assets/auth-brand-editorial.jpg";

export const Route = createFileRoute("/auth")({
  ssr: false,
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);

  // login
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [stayLoggedIn, setStayLoggedIn] = useState(true);

  // signup
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [role, setRole] = useState("designer");

  useEffect(() => {
    const uid = localStorage.getItem("vyra:uid");
    if (uid) navigate({ to: "/dashboard" });
  }, [navigate]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const q = query(collection(db, "users"), where("email", "==", email), where("password", "==", password));
      const snapshot = await getDocs(q);
      if (snapshot.empty) {
        toast.error("Invalid credentials");
        return;
      }
      const userDoc = snapshot.docs[0];
      localStorage.setItem("vyra:uid", userDoc.id);
      localStorage.setItem("vyra:email", email);
      localStorage.setItem("vyra:name", userDoc.data().full_name);
      toast.success("Welcome back");
      navigate({ to: "/dashboard" });
    } catch (error: any) {
      toast.error(error.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    if (!signupPassword) return toast.error("Please enter a password");
    setLoading(true);
    try {
      const q = query(collection(db, "users"), where("email", "==", signupEmail));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        toast.error("Email already in use");
        return;
      }
      
      const docRef = await addDoc(collection(db, "users"), {
        full_name: fullName,
        role: role,
        email: signupEmail,
        password: signupPassword,
        created_at: new Date().toISOString()
      });
      
      localStorage.setItem("vyra:uid", docRef.id);
      localStorage.setItem("vyra:email", signupEmail);
      localStorage.setItem("vyra:name", fullName);
      toast.success("Account created");
      navigate({ to: "/dashboard" });
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-10"
      style={{ background: "oklch(0.32 0.018 250)" }}
    >
      <div className="relative w-full max-w-4xl rounded-md overflow-hidden shadow-2xl bg-card">
        <Link
          to="/"
          aria-label="Close"
          className="absolute top-4 right-4 z-20 h-9 w-9 inline-flex items-center justify-center rounded-full bg-background/80 hover:bg-background text-foreground transition"
        >
          <X className="h-4 w-4" />
        </Link>

        <div className="grid md:grid-cols-2 min-h-[520px]">
          {/* LEFT — form panel with muted overlay */}
          <div className="relative p-8 md:p-12 flex flex-col justify-center" style={{ background: "linear-gradient(rgba(120,130,140,0.78), rgba(120,130,140,0.78)), var(--gradient-hero)" }}>
            <div className="text-center mb-8">
              <h1 className="font-serif tracking-[0.3em] text-white text-2xl md:text-3xl">
                {mode === "login" ? "LOGIN" : "SIGN UP"}
              </h1>
            </div>

            {mode === "login" ? (
              <form onSubmit={handleLogin} className="space-y-5 max-w-xs mx-auto w-full">
                <div className="space-y-1">
                  <Label htmlFor="email" className="text-white/90 text-xs tracking-wider uppercase">Email Address</Label>
                  <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    className="bg-transparent border-0 border-b border-white/40 rounded-none px-0 text-white placeholder:text-white/50 focus-visible:ring-0 focus-visible:border-white" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="password" className="text-white/90 text-xs tracking-wider uppercase">Password</Label>
                  <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                    className="bg-transparent border-0 border-b border-white/40 rounded-none px-0 text-white placeholder:text-white/50 focus-visible:ring-0 focus-visible:border-white" />
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <Checkbox id="stay" checked={stayLoggedIn} onCheckedChange={(v) => setStayLoggedIn(!!v)}
                    className="border-white/60 data-[state=checked]:bg-white data-[state=checked]:text-foreground" />
                  <Label htmlFor="stay" className="text-white/90 text-xs cursor-pointer">Stay Logged In</Label>
                </div>
                <Button type="submit" disabled={loading} className="w-full bg-white text-foreground hover:bg-white/90 rounded-sm tracking-widest uppercase text-xs h-11">
                  {loading ? "Signing in..." : "Login"}
                </Button>
                <p className="text-center text-white/80 text-xs pt-2">
                  No account yet?{" "}
                  <button type="button" onClick={() => setMode("signup")} className="underline hover:text-white">Sign up here</button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleSignup} className="space-y-4 max-w-xs mx-auto w-full">
                <div className="space-y-1">
                  <Label htmlFor="fn" className="text-white/90 text-xs tracking-wider uppercase">Full Name</Label>
                  <Input id="fn" required value={fullName} onChange={(e) => setFullName(e.target.value)}
                    className="bg-transparent border-0 border-b border-white/40 rounded-none px-0 text-white focus-visible:ring-0 focus-visible:border-white" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="se" className="text-white/90 text-xs tracking-wider uppercase">Email Address</Label>
                  <Input id="se" type="email" required value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)}
                    className="bg-transparent border-0 border-b border-white/40 rounded-none px-0 text-white focus-visible:ring-0 focus-visible:border-white" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="sp" className="text-white/90 text-xs tracking-wider uppercase">Password</Label>
                  <Input id="sp" type="password" required value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)}
                    className="bg-transparent border-0 border-b border-white/40 rounded-none px-0 text-white focus-visible:ring-0 focus-visible:border-white" />
                </div>
                <div className="space-y-1">
                  <Label className="text-white/90 text-xs tracking-wider uppercase">Role</Label>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger className="bg-transparent border-0 border-b border-white/40 rounded-none px-0 text-white focus:ring-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="brand_owner">Brand Owner</SelectItem>
                      <SelectItem value="designer">Designer</SelectItem>
                      <SelectItem value="community_reviewer">Community Reviewer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" disabled={loading} className="w-full bg-white text-foreground hover:bg-white/90 rounded-sm tracking-widest uppercase text-xs h-11 mt-2">
                  {loading ? "Creating..." : "Create Account"}
                </Button>
                <p className="text-center text-white/80 text-xs">
                  Already have an account?{" "}
                  <button type="button" onClick={() => setMode("login")} className="underline hover:text-white">Login</button>
                </p>
              </form>
            )}

          </div>

          {/* RIGHT — brand image panel */}
          <div
            className="relative min-h-[320px] md:min-h-full overflow-hidden"
            style={{
              backgroundImage:
                `linear-gradient(rgba(60,55,50,0.18), rgba(60,55,50,0.18)), url(${authBrandImage})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
            role="img"
            aria-label="Fashion studio workspace with garments and brand design materials"
          />
        </div>
      </div>
    </div>
  );
}
