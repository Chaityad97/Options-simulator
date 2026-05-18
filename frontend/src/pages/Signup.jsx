import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import api from "@/services/api";
import { Loader2 } from "lucide-react";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({
        title: "Passwords don't match",
        description: "Please make sure your passwords match",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await api.post("/register/", { name, email, password });
      toast({
        title: "Account created!",
        description: "You can now sign in with your credentials",
      });
      navigate("/login");
    } catch (error) {
      toast({
        title: "Registration failed",
        description: error.response?.data?.detail || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // CSS variables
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
    radius: "0.5rem",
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
          border: `1px solid ${theme.border}`,
          borderRadius: theme.radius,
          backgroundColor: theme.card,
          backdropFilter: "blur(10px)",
          boxShadow: "0 0 12px rgba(56,232,198,0.15)",
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: "1.5rem",
          }}
        >
          <div
            style={{
              width: "4rem",
              height: "4rem",
              borderRadius: "0.75rem",
              background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})`,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              boxShadow: "0 0 20px rgba(56,232,198,0.3)",
            }}
          >
            <span
              style={{
                fontSize: "1.875rem",
                fontWeight: "bold",
                color: theme.background,
              }}
            >
              O
            </span>
          </div>
        </div>

        {/* Heading */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h2
            style={{
              fontSize: "1.5rem",
              fontWeight: "700",
              color: theme.foreground,
            }}
          >
            Create Account
          </h2>
          <p
            style={{
              fontSize: "0.875rem",
              color: theme.muted,
              marginTop: "0.5rem",
            }}
          >
            Start your options trading journey
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          {[
            { label: "Name", id: "name", type: "text", value: name, setValue: setName },
            { label: "Email", id: "email", type: "email", value: email, setValue: setEmail },
            { label: "Password", id: "password", type: "password", value: password, setValue: setPassword },
            { label: "Confirm Password", id: "confirmPassword", type: "password", value: confirmPassword, setValue: setConfirmPassword },
          ].map((field) => (
            <div key={field.id} style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label htmlFor={field.id} style={{ color: theme.foreground, fontWeight: "500" }}>
                {field.label}
              </label>
              <input
                id={field.id}
                type={field.type}
                placeholder={field.label}
                value={field.value}
                onChange={(e) => field.setValue(e.target.value)}
                required
                style={{
                  padding: "0.5rem 0.75rem",
                  borderRadius: theme.radius,
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.secondary,
                  color: theme.foreground,
                  outline: "none",
                }}
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: "100%",
              padding: "0.75rem",
              fontWeight: "600",
              borderRadius: theme.radius,
              backgroundColor: theme.primary,
              color: theme.background,
              cursor: "pointer",
              boxShadow: "0 0 15px rgba(56,232,198,0.2)",
              transition: "box-shadow 0.3s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.boxShadow = "0 0 25px rgba(56,232,198,0.4)")}
            onMouseOut={(e) => (e.currentTarget.style.boxShadow = "0 0 15px rgba(56,232,198,0.2)")}
          >
            {isLoading ? (
              <>
                <Loader2 style={{ marginRight: "0.5rem", width: "1rem", height: "1rem", animation: "spin 1s linear infinite" }} />
                Creating account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        {/* Footer */}
        <div style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.875rem", color: theme.muted }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: theme.primary, fontWeight: "500", textDecoration: "underline" }}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
