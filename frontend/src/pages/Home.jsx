import { useNavigate } from "react-router-dom";
import { TrendingUp, BarChart3, Activity, Zap } from "lucide-react";

export default function Home() {
  const navigate = useNavigate();

  const features = [
    {
      icon: BarChart3,
      title: "Real-Time Option Chain",
      description: "Track live option prices, Greeks, and OI data",
    },
    {
      icon: TrendingUp,
      title: "Strategy Builder",
      description: "Build and analyze complex option strategies",
    },
    {
      icon: Activity,
      title: "IV Analysis",
      description: "Visualize implied volatility smiles and skews",
    },
    {
      icon: Zap,
      title: "Max Pain Calculator",
      description: "Identify key support and resistance levels",
    },
  ];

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

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: theme.background,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Hero Section */}
      <div
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "1.5rem",
        }}
      >
        <div style={{ maxWidth: "96rem", width: "100%" }}>
          <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "2rem" }}>
            {/* Logo */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div
                style={{
                  width: "5rem",
                  height: "5rem",
                  borderRadius: theme.radius,
                  background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})`,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  boxShadow: "0 0 30px rgba(56,232,198,0.3)",
                }}
              >
                <span
                  style={{
                    fontSize: "2.5rem",
                    fontWeight: "bold",
                    color: theme.background,
                  }}
                >
                  O
                </span>
              </div>
            </div>

            {/* Heading */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <h1
                style={{
                  fontSize: "3rem",
                  fontWeight: "700",
                  color: theme.foreground,
                  lineHeight: 1.2,
                }}
              >
                Options Analytics
              </h1>
              <p
                style={{
                  fontSize: "1.25rem",
                  color: theme.muted,
                  maxWidth: "40rem",
                  margin: "0 auto",
                }}
              >
                Professional-grade options trading dashboard with real-time Greeks, 
                strategy builder, and advanced analytics.
              </p>
            </div>

            {/* CTA Buttons */}
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
              <button
                onClick={() => navigate("/login")}
                style={{
                  padding: "0.75rem 1.5rem",
                  fontSize: "1rem",
                  fontWeight: "600",
                  borderRadius: theme.radius,
                  backgroundColor: theme.primary,
                  color: theme.background,
                  cursor: "pointer",
                  boxShadow: "0 0 20px rgba(56,232,198,0.3)",
                  transition: "box-shadow 0.3s",
                }}
                onMouseOver={(e) => (e.currentTarget.style.boxShadow = "0 0 30px rgba(56,232,198,0.5)")}
                onMouseOut={(e) => (e.currentTarget.style.boxShadow = "0 0 20px rgba(56,232,198,0.3)")}
              >
                Login
              </button>
              <button
                onClick={() => navigate("/signup")}
                style={{
                  padding: "0.75rem 1.5rem",
                  fontSize: "1rem",
                  fontWeight: "600",
                  borderRadius: theme.radius,
                  border: `2px solid ${theme.primary}80`,
                  backgroundColor: "transparent",
                  color: theme.foreground,
                  cursor: "pointer",
                  transition: "background-color 0.3s",
                }}
                onMouseOver={(e) => (e.currentTarget.style.backgroundColor = `${theme.primary}1A`)}
                onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                Sign Up
              </button>
            </div>

            {/* Features Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(15rem, 1fr))",
                gap: "1.5rem",
                marginTop: "4rem",
              }}
            >
              {features.map((feature, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "1.5rem",
                    border: `1px solid ${theme.border}`,
                    borderRadius: theme.radius,
                    backgroundColor: theme.card,
                    backdropFilter: "blur(6px)",
                    boxShadow: "0 0 15px rgba(56,232,198,0.15)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                  }}
                >
                  <feature.icon
                    style={{
                      width: "2.5rem",
                      height: "2.5rem",
                      color: theme.primary,
                      marginBottom: "1rem",
                    }}
                  />
                  <h3
                    style={{
                      fontSize: "1.125rem",
                      fontWeight: "600",
                      color: theme.foreground,
                      marginBottom: "0.5rem",
                    }}
                  >
                    {feature.title}
                  </h3>
                  <p style={{ fontSize: "0.875rem", color: theme.muted }}>
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer
        style={{
          padding: "1.5rem",
          textAlign: "center",
          fontSize: "0.875rem",
          color: theme.muted,
          borderTop: `1px solid ${theme.border}`,
        }}
      >
        <p>© 2025 Options Analytics Platform. Built for traders, by traders.</p>
      </footer>
    </div>
  );
}
