import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import "./App.css";
import StrategySimulator from "./components/StrategySimulator";
import VolatilityPage from "./pages/VolatilityPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/volatility" element={<VolatilityPage />} />
       <Route path="/" element={<Home />} /> 
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard/:symbol" element={<Dashboard />} />
        <Route path="/dashboard" element={<Navigate to="/dashboard/AAPL" replace />} />
        <Route path="*" element={<NotFound />} />
        <Route path="/new" element={<StrategySimulator />} />
      </Routes>
      <Toaster />
    </Router>
  );
}

export default App;
