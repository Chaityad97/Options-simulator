import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import api from "@/services/api";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const theme = {
    background: "hsl(216, 57%, 3%)",
    foreground: "hsl(210, 40%, 93%)",
    card: "hsl(215, 35%, 9%)",
    cardBlur: "rgba(255,255,255,0.05)",
    border: "hsl(215, 25%, 15%)",
    primary: "hsl(169, 78%, 56%)",
    accent: "hsl(271, 80%, 61%)",
    secondary: "hsl(215, 25%, 20%)",
    muted: "hsl(214, 17%, 59%)",
    radius: "0.75rem",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await api.post("/token/", { email, password });
      localStorage.setItem("access_token", response.data.access);
      localStorage.setItem("refresh_token", response.data.refresh);

      toast({
        title: "Login successful",
        description: "Welcome back!",
      });

      navigate("/dashboard/NIFTY");
    } catch (error) {
      toast({
        title: "Login failed",
        description: error.response?.data?.detail || "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: theme.background,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "1.5rem",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "28rem",
          padding: "2rem",
          borderRadius: theme.radius,
          backgroundColor: `${theme.card}CC`,
          backdropFilter: "blur(6px)",
          border: `1px solid ${theme.border}`,
          boxShadow: "0 0 20px rgba(56,232,198,0.3)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "1.5rem" }}>
          <div
            style={{
              width: "4rem",
              height: "4rem",
              borderRadius: theme.radius,
              background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})`,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              boxShadow: "0 0 20px rgba(56,232,198,0.3)",
            }}
          >
            <span style={{ fontSize: "1.75rem", fontWeight: "bold", color: theme.background }}>O</span>
          </div>
        </div>

        {/* Heading */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "700", color: theme.foreground }}>Welcome Back</h2>
          <p style={{ fontSize: "0.875rem", color: theme.muted, marginTop: "0.5rem" }}>
            Sign in to access your dashboard
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ width: "100%", display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <label htmlFor="email" style={{ color: theme.foreground, fontWeight: 500 }}>Email</label>
            <input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                padding: "0.5rem 0.75rem",
                borderRadius: theme.radius,
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.secondary,
                color: theme.foreground,
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <label htmlFor="password" style={{ color: theme.foreground, fontWeight: 500 }}>Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                padding: "0.5rem 0.75rem",
                borderRadius: theme.radius,
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.secondary,
                color: theme.foreground,
              }}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              borderRadius: theme.radius,
              backgroundColor: theme.primary,
              color: theme.background,
              fontWeight: 600,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "0.5rem",
              cursor: "pointer",
              boxShadow: "0 0 15px rgba(56,232,198,0.2)",
              transition: "box-shadow 0.3s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.boxShadow = "0 0 25px rgba(56,232,198,0.4)")}
            onMouseOut={(e) => (e.currentTarget.style.boxShadow = "0 0 15px rgba(56,232,198,0.2)")}
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" style={{ width: "1rem", height: "1rem" }} />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Footer */}
        <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
          <p style={{ fontSize: "0.875rem", color: theme.muted }}>
            Don't have an account?{" "}
            <Link to="/signup" style={{ color: theme.primary, fontWeight: 500, textDecoration: "underline" }}>
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
