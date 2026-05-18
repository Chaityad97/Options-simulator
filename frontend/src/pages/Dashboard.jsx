import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { GreeksCard } from "@/components/GreeksCard";
import { OptionChainTable } from "@/components/OptionChainTable";
import { IVChart } from "@/components/IVChart";
import { PCRWidget } from "@/components/PCRWidget";
import { MaxPainChart } from "@/components/MaxPainChart";
import StrategyBuilder from "@/components/StrategyBuilder";

import { PnLChart } from "@/components/PnLChart";
import { HistoricalDataView } from "@/components/HistoricalDataView";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Dashboard() {
  const { symbol } = useParams();
  const [expiries, setExpiries] = useState([]);
  const [selectedExpiry, setSelectedExpiry] = useState("");
  const [spotPrice, setSpotPrice] = useState(null);
  const [greeksData, setGreeksData] = useState([]);
  const [callsData, setCallsData] = useState([]);
  const [putsData, setPutsData] = useState([]);
  const [ivData, setIvData] = useState([]);
  const [maxPainData, setMaxPainData] = useState([]);
  const [pcr, setPcr] = useState(null);
  const [currentStrategy, setCurrentStrategy] = useState([]);

  // Fetch available expiries when symbol changes
  useEffect(() => {
    async function fetchExpiries() {
      try {
        const res = await fetch(`http://127.0.0.1:8000/api/expiries/${symbol}/`);
        const data = await res.json();

        if (Array.isArray(data.expiries) && data.expiries.length > 0) {
          setExpiries(data.expiries);
          setSelectedExpiry(data.expiries[0]); // Default to first expiry
        } else {
          console.error("No expiries found for", symbol);
        }
      } catch (error) {
        console.error("Error fetching expiries:", error);
      }
    }

    if (symbol) fetchExpiries();
  }, [symbol]);

  // Fetch option chain when expiry changes
  useEffect(() => {
    async function fetchOptionData() {
      if (!selectedExpiry) return;
      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/option-chain/${symbol}/${selectedExpiry}/`
        );
        const data = await response.json();

        setSpotPrice(data.spotPrice);
        setGreeksData(data.greeksData || []);
        setCallsData(data.callsData || []);
        setPutsData(data.putsData || []);
        setIvData(data.ivData || []);
        setMaxPainData(data.maxPainData || []);
        setPcr(data.pcr || null);
      } catch (error) {
        console.error("Error fetching option chain data:", error);
      }
    }

    if (symbol && selectedExpiry) fetchOptionData();
  }, [symbol, selectedExpiry]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <Navbar />
      <main className="ml-16 pt-16 p-6">
        <div className="max-w-[1600px] mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">{symbol}</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Spot:{" "}
                <span className="text-primary font-bold font-mono">
                  {spotPrice ?? "Loading..."}
                </span>
              </p>
            </div>

            {/* Expiry Dropdown */}
            <Select value={selectedExpiry} onValueChange={setSelectedExpiry}>
              <SelectTrigger className="w-48 bg-secondary border-border">
                <SelectValue placeholder="Select expiry" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border max-h-64 overflow-y-auto">
                {expiries.length > 0 ? (
                  expiries.map((expiry) => (
                    <SelectItem key={expiry} value={expiry}>
                      {expiry}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem disabled>No expiries available</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Greeks Summary */}
          <div className="grid grid-cols-5 gap-4">
            {greeksData.map((greek, idx) => (
              <GreeksCard key={idx} {...greek} />
            ))}
          </div>

          {/* Tabs */}
          <Tabs defaultValue="chain" className="w-full">
            <TabsList className="grid w-full grid-cols-5 bg-secondary">
              <TabsTrigger value="chain">Option Chain</TabsTrigger>
              <TabsTrigger value="strategy">Strategy Builder</TabsTrigger>
              <TabsTrigger value="pnl">P&L Graph</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="historical">Historical</TabsTrigger>
            </TabsList>

            <TabsContent value="chain">
              <OptionChainTable
                calls={callsData}
                puts={putsData}
                spotPrice={spotPrice}
              />
            </TabsContent>

            <TabsContent value="strategy">
              <StrategyBuilder spotPrice={spotPrice} />
            </TabsContent>


            <TabsContent value="pnl">
              <PnLChart strategy={currentStrategy} spotPrice={spotPrice} />
            </TabsContent>

            <TabsContent value="analytics">
              <div className="grid grid-cols-3 gap-6">
                <div className="col-span-2">
                  <IVChart data={ivData} />
                </div>
                <PCRWidget pcr={pcr} />
              </div>
              <MaxPainChart
                data={maxPainData}
                maxPainStrike={19600}
                spotPrice={spotPrice}
              />
            </TabsContent>

            <TabsContent value="historical">
              <HistoricalDataView />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
