import { Search, User, LogOut } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// ✅ US Market symbols — highly traded with available option chains on yfinance
const symbols = [
  "AAPL",    // Apple Inc.
  "MSFT",    // Microsoft Corp.
  "GOOGL",   // Alphabet Inc.
  "AMZN",    // Amazon.com Inc.
  "TSLA",    // Tesla Inc.
  "NVDA",    // Nvidia Corp.
  "META",    // Meta Platforms Inc.
  "NFLX",    // Netflix Inc.
  "AMD",     // Advanced Micro Devices
  "INTC",    // Intel Corp.
  "SPY",     // S&P 500 ETF
  "QQQ",     // Nasdaq 100 ETF
  "BABA",    // Alibaba Group
  "DIS",     // Disney
  "JPM",     // JPMorgan Chase
  "BAC",     // Bank of America
  "V",       // Visa Inc.
  "MA",      // Mastercard
  "XOM",     // Exxon Mobil
  "WMT",     // Walmart
];

export const Navbar = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/dashboard/${searchQuery.toUpperCase()}`);
      setSearchQuery("");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    navigate("/login");
  };

  const filteredSymbols = symbols.filter((symbol) =>
    symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <header className="fixed top-0 left-16 right-0 h-16 bg-card border-b border-border flex items-center justify-between px-6 z-50">
      {/* Search bar */}
      <form onSubmit={handleSearch} className="relative w-96">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search stock symbol (AAPL, MSFT, TSLA...)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-secondary border-border"
          list="symbols"
        />
        <datalist id="symbols">
          {filteredSymbols.map((symbol) => (
            <option key={symbol} value={symbol} />
          ))}
        </datalist>
      </form>

      {/* User menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="rounded-full">
            <User className="w-5 h-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 bg-popover border-border">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-border" />
          <DropdownMenuItem onClick={() => navigate("/settings")}>
            Settings
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleLogout} className="text-destructive">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
};
