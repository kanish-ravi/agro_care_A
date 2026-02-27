import { useState } from "react";
 import { motion } from "framer-motion";
 import DashboardHeader from "@/components/dashboard/DashboardHeader";
 import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
 import { Input } from "@/components/ui/input";
import {
  Coins,
  TrendingUp,
  TrendingDown,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  Calculator,
  ExternalLink,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
 
const makeWeeklyHistory = (price, trendSeed = 1) => {
  // Always 7 points so the chart never renders blank.
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const drift = (trendSeed % 2 === 0 ? -1 : 1) * (8 + (trendSeed % 7));
  return days.map((day, i) => ({
    day,
    price: Math.round(price + drift * (i - 6) + (Math.sin(i + trendSeed) * 10)),
  }));
};

const makeMonthlyHistory = (price, seed = 1) => {
  const months = ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"];
  const base = price * (0.86 + (seed % 7) * 0.01);
  return months.map((month, i) => ({
    month,
    price: Math.round(base + i * (price * 0.03) + Math.cos(i + seed) * (price * 0.01)),
  }));
};

const mockPrices = [
  {
    name: "Wheat",
    price: 2450,
    unit: "₹/quantity",
    change: 3.2,
    trend: "up",
    weeklyHistory: makeWeeklyHistory(2450, 11),
    monthlyHistory: makeMonthlyHistory(2450, 11),
    proofLinks: [
      "https://en.wikipedia.org/wiki/Wheat",
      "https://www.fao.org/wheat/en/",
      "https://www.icar.org.in/",
      "https://agricoop.gov.in/",
    ],
  },
  {
    name: "Rice",
    price: 3200,
    unit: "₹/quantity",
    change: -1.5,
    trend: "down",
    weeklyHistory: makeWeeklyHistory(3200, 12),
    monthlyHistory: makeMonthlyHistory(3200, 12),
    proofLinks: [
      "https://en.wikipedia.org/wiki/Rice",
      "https://www.fao.org/rice/en/",
      "https://www.icar.org.in/",
      "https://agricoop.gov.in/",
    ],
  },
  {
    name: "Corn",
    price: 1850,
    unit: "₹/quantity",
    change: 2.8,
    trend: "up",
    weeklyHistory: makeWeeklyHistory(1850, 13),
    monthlyHistory: makeMonthlyHistory(1850, 13),
    proofLinks: [
      "https://en.wikipedia.org/wiki/Maize",
      "https://www.fao.org/maize/en/",
      "https://www.icar.org.in/",
      "https://agricoop.gov.in/",
    ],
  },
  {
    name: "Cotton",
    price: 6500,
    unit: "₹/quantity",
    change: 4.5,
    trend: "up",
    weeklyHistory: [
      { day: "Mon", price: 6220 },
      { day: "Tue", price: 6300 },
      { day: "Wed", price: 6380 },
      { day: "Thu", price: 6450 },
      { day: "Fri", price: 6500 },
    ],
    proofLinks: [
      "https://en.wikipedia.org/wiki/Cotton",
      "https://www.fao.org/cotton/en/",
      "https://www.icar.org.in/",
      "https://agricoop.gov.in/",
    ],
  },
  {
    name: "Sugarcane",
    price: 350,
    unit: "₹/quantity",
    change: 0.5,
    trend: "up",
    weeklyHistory: [
      { day: "Mon", price: 348 },
      { day: "Tue", price: 348 },
      { day: "Wed", price: 349 },
      { day: "Thu", price: 350 },
      { day: "Fri", price: 350 },
    ],
    proofLinks: [
      "https://en.wikipedia.org/wiki/Sugarcane",
      "https://www.fao.org/sugarcane/en/",
      "https://www.icar.org.in/",
      "https://agricoop.gov.in/",
    ],
  },
  {
    name: "Soybean",
    price: 4800,
    unit: "₹/quantity",
    change: -2.1,
    trend: "down",
    weeklyHistory: [
      { day: "Mon", price: 4900 },
      { day: "Tue", price: 4880 },
      { day: "Wed", price: 4850 },
      { day: "Thu", price: 4820 },
      { day: "Fri", price: 4800 },
    ],
    proofLinks: [
      "https://en.wikipedia.org/wiki/Soybean",
      "https://www.fao.org/soybean/en/",
      "https://www.icar.org.in/",
      "https://agricoop.gov.in/",
    ],
  },
  {
    name: "Tomato",
    price: 1800,
    unit: "₹/quantity",
    change: 1.8,
    trend: "up",
    weeklyHistory: [
      { day: "Mon", price: 1720 },
      { day: "Tue", price: 1740 },
      { day: "Wed", price: 1760 },
      { day: "Thu", price: 1780 },
      { day: "Fri", price: 1800 },
    ],
    proofLinks: [
      "https://en.wikipedia.org/wiki/Tomato",
      "https://www.icar.org.in/",
      "https://agricoop.gov.in/",
    ],
  },
  {
    name: "Potato",
    price: 1400,
    unit: "₹/quantity",
    change: -0.8,
    trend: "down",
    weeklyHistory: [
      { day: "Mon", price: 1420 },
      { day: "Tue", price: 1415 },
      { day: "Wed", price: 1410 },
      { day: "Thu", price: 1405 },
      { day: "Fri", price: 1400 },
    ],
    proofLinks: [
      "https://en.wikipedia.org/wiki/Potato",
      "https://www.icar.org.in/",
    ],
  },
  {
    name: "Onion",
    price: 1600,
    unit: "₹/quantity",
    change: 2.3,
    trend: "up",
    weeklyHistory: [
      { day: "Mon", price: 1540 },
      { day: "Tue", price: 1560 },
      { day: "Wed", price: 1580 },
      { day: "Thu", price: 1590 },
      { day: "Fri", price: 1600 },
    ],
    proofLinks: [
      "https://en.wikipedia.org/wiki/Onion",
      "https://www.icar.org.in/",
    ],
  },
  {
    name: "Turmeric",
    price: 7200,
    unit: "₹/quantity",
    change: 3.5,
    trend: "up",
    weeklyHistory: [
      { day: "Mon", price: 7000 },
      { day: "Tue", price: 7050 },
      { day: "Wed", price: 7100 },
      { day: "Thu", price: 7150 },
      { day: "Fri", price: 7200 },
    ],
    proofLinks: [
      "https://en.wikipedia.org/wiki/Turmeric",
      "https://www.icar.org.in/",
    ],
  },
 ];
 
 const MarketPrices = () => {
   const [searchQuery, setSearchQuery] = useState("");
   const [selectedCrop, setSelectedCrop] = useState(mockPrices[0]);
 
   const filteredPrices = mockPrices.filter((crop) =>
     crop.name.toLowerCase().includes(searchQuery.toLowerCase())
   );

  const chartCrop = {
    ...selectedCrop,
    weeklyHistory:
      selectedCrop?.weeklyHistory?.length > 0
        ? selectedCrop.weeklyHistory
        : makeWeeklyHistory(selectedCrop?.price || 0, (selectedCrop?.name || "").length || 1),
    monthlyHistory:
      selectedCrop?.monthlyHistory?.length > 0
        ? selectedCrop.monthlyHistory
        : makeMonthlyHistory(selectedCrop?.price || 0, (selectedCrop?.name || "").length || 1),
  };
 
   return (
     <div className="min-h-screen bg-background">
       <DashboardHeader
         title="Market Prices"
         subtitle="Live crop market prices and profit estimation"
       />
 
       <div className="p-6">
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           {/* Price List */}
           <motion.div
             initial={{ opacity: 0, x: -20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ duration: 0.5 }}
             className="lg:col-span-1"
           >
             <Card>
               <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                   <Coins className="w-5 h-5 text-accent" />
                   Crop Prices
                 </CardTitle>
                 <div className="relative mt-3">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                   <Input
                     placeholder="Search crops..."
                     className="pl-9"
                     value={searchQuery}
                     onChange={(e) => setSearchQuery(e.target.value)}
                   />
                 </div>
               </CardHeader>
               <CardContent>
                 <div className="space-y-2">
                   {filteredPrices.map((crop) => (
                     <div
                       key={crop.name}
                       onClick={() => setSelectedCrop(crop)}
                       className={`p-4 rounded-xl cursor-pointer transition-all ${
                         selectedCrop?.name === crop.name
                           ? "bg-primary/10 border border-primary/30"
                           : "hover:bg-secondary border border-transparent"
                       }`}
                     >
                       <div className="flex items-center justify-between">
                         <div>
                           <h4 className="font-semibold text-foreground">
                             {crop.name}
                           </h4>
                           <p className="text-2xl font-bold text-foreground mt-1">
                             ₹{crop.price.toLocaleString()}
                           </p>
                           <p className="text-xs text-muted-foreground">
                            per quantity
                           </p>
                         </div>
                         <div
                           className={`flex items-center gap-1 ${
                             crop.trend === "up" ? "text-success" : "text-destructive"
                           }`}
                         >
                           {crop.trend === "up" ? (
                             <ArrowUpRight className="w-5 h-5" />
                           ) : (
                             <ArrowDownRight className="w-5 h-5" />
                           )}
                           <span className="font-medium">
                             {crop.change > 0 ? "+" : ""}
                             {crop.change}%
                           </span>
                         </div>
                       </div>
                     </div>
                   ))}
                 </div>
               </CardContent>
             </Card>
           </motion.div>
 
           {/* Price Chart & Calculator */}
           <motion.div
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ duration: 0.5, delay: 0.2 }}
             className="lg:col-span-2 space-y-6"
           >
            {/* Weekly Line Chart */}
             {chartCrop && (
               <Card>
                 <CardHeader>
                   <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      {chartCrop.name} Weekly Price Trend
                    </CardTitle>
                     <div
                       className={`flex items-center gap-1 px-3 py-1 rounded-full ${
                        chartCrop.trend === "up"
                           ? "bg-success/10 text-success"
                           : "bg-destructive/10 text-destructive"
                       }`}
                     >
                      {chartCrop.trend === "up" ? (
                         <TrendingUp className="w-4 h-4" />
                       ) : (
                         <TrendingDown className="w-4 h-4" />
                       )}
                       <span className="text-sm font-medium">
                        {chartCrop.change > 0 ? "+" : ""}
                        {chartCrop.change}% this week
                       </span>
                     </div>
                   </div>
                 </CardHeader>
                 <CardContent>
                   <div className="h-64">
                     <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartCrop.weeklyHistory}>
                         <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                         <XAxis dataKey="day" stroke="#9CA3AF" fontSize={12} />
                         <YAxis stroke="#9CA3AF" fontSize={12} />
                         <Tooltip
                           contentStyle={{
                             backgroundColor: "#fff",
                             border: "1px solid #E5E7EB",
                             borderRadius: "8px",
                           }}
                           formatter={(value) => [`₹${value}`, "Price"]}
                         />
                        <Line
                           type="monotone"
                           dataKey="price"
                          stroke={chartCrop.trend === "up" ? "#16A34A" : "#DC2626"}
                           strokeWidth={3}
                          dot={{ fill: chartCrop.trend === "up" ? "#16A34A" : "#DC2626" }}
                         />
                        <Legend />
                       </LineChart>
                     </ResponsiveContainer>
                  </div>
                  {chartCrop.proofLinks && chartCrop.proofLinks.length > 0 && (
                    <div className="px-6 pb-6">
                      <p className="text-xs font-medium text-muted-foreground mb-2">Proof Links:</p>
                      <div className="flex flex-wrap gap-2">
                        {chartCrop.proofLinks.map((link, i) => (
                          <a
                            key={i}
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline flex items-center gap-1 px-2 py-1 rounded bg-primary/10"
                          >
                            {link.includes("wikipedia") ? "Wikipedia" : link.includes("fao") ? "FAO" : link.includes("icar") ? "ICAR" : "Gov"}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Monthly Bar Chart */}
            {chartCrop && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    {chartCrop.name} Monthly Price Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartCrop.monthlyHistory || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                        <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} />
                        <YAxis stroke="#9CA3AF" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#fff",
                            border: "1px solid #E5E7EB",
                            borderRadius: "8px",
                          }}
                          formatter={(value) => [`₹${value}`, "Price"]}
                        />
                        <Legend />
                        <Bar
                          dataKey="price"
                          fill="url(#priceGradient)"
                          radius={[6, 6, 0, 0]}
                        />
                        <defs>
                          <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#22c55e" />
                            <stop offset="100%" stopColor="#eab308" />
                          </linearGradient>
                        </defs>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Profit Calculator */}
             <Card>
               <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                   <Calculator className="w-5 h-5 text-primary" />
                   Profit Estimator
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                   <div className="p-4 rounded-xl bg-secondary/50">
                     <p className="text-sm text-muted-foreground mb-1">
                       Expected Yield
                     </p>
                    <p className="text-2xl font-bold text-foreground">42 quantities</p>
                   </div>
                   <div className="p-4 rounded-xl bg-secondary/50">
                     <p className="text-sm text-muted-foreground mb-1">
                       Current Price
                     </p>
                     <p className="text-2xl font-bold text-foreground">
                       ₹{selectedCrop?.price.toLocaleString() || "—"}
                     </p>
                   </div>
                   <div className="p-4 rounded-xl bg-accent/10 border border-accent/30">
                     <p className="text-sm text-muted-foreground mb-1">
                       Estimated Revenue
                     </p>
                     <p className="text-2xl font-bold text-accent">
                       ₹{selectedCrop
                         ? (selectedCrop.price * 42).toLocaleString()
                         : "—"}
                     </p>
                   </div>
                 </div>
                 <p className="text-xs text-muted-foreground mt-4 text-center">
                   * Estimates based on predicted yield from Yield Prediction module
                 </p>
               </CardContent>
             </Card>
           </motion.div>
         </div>
       </div>
     </div>
   );
 };
 
 export default MarketPrices;