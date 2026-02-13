 import { motion } from "framer-motion";
 import { Link } from "react-router-dom";
 import DashboardHeader from "@/components/dashboard/DashboardHeader";
 import {
   Sprout,
   Shield,
   TrendingUp,
   Droplets,
   Camera,
   Coins,
   ArrowUpRight,
   ArrowDownRight,
   Cloud,
   Thermometer,
   Wind,
   Droplet,
 } from "lucide-react";
 import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
 import {
   LineChart,
   Line,
   XAxis,
   YAxis,
   CartesianGrid,
   Tooltip,
   ResponsiveContainer,
   AreaChart,
   Area,
   PieChart,
   Pie,
   Cell,
 } from "recharts";
 
 const stats = [
   {
     title: "Active Crops",
     value: "12",
     change: "+2",
     trend: "up",
     icon: Sprout,
     color: "bg-green",
   },
   {
     title: "Risk Alerts",
     value: "3",
     change: "-1",
     trend: "down",
     icon: Shield,
     color: "bg-warning",
   },
   {
     title: "Avg Yield Score",
     value: "87%",
     change: "+5%",
     trend: "up",
     icon: TrendingUp,
     color: "bg-info",
   },
   {
     title: "Water Efficiency",
     value: "92%",
     change: "+3%",
     trend: "up",
     icon: Droplets,
     color: "bg-green-light",
   },
 ];
 
 const yieldData = [
   { month: "Jan", actual: 65, predicted: 70 },
   { month: "Feb", actual: 72, predicted: 75 },
   { month: "Mar", actual: 78, predicted: 80 },
   { month: "Apr", actual: 85, predicted: 82 },
   { month: "May", actual: 82, predicted: 85 },
   { month: "Jun", actual: 90, predicted: 88 },
 ];
 
 const cropDistribution = [
   { name: "Wheat", value: 35, color: "#F59E0B" },
   { name: "Rice", value: 25, color: "#10B981" },
   { name: "Corn", value: 20, color: "#3B82F6" },
   { name: "Cotton", value: 12, color: "#8B5CF6" },
   { name: "Others", value: 8, color: "#6B7280" },
 ];
 
 const quickActions = [
   {
     title: "Crop Suitability",
     description: "Find best crops for your land",
     icon: Sprout,
     href: "/dashboard/crop-suitability",
     color: "bg-green",
   },
   {
     title: "Risk Assessment",
     description: "Check weather-based risks",
     icon: Shield,
     href: "/dashboard/risk-assessment",
     color: "bg-warning",
   },
   {
     title: "Disease Detection",
     description: "Upload leaf image for analysis",
     icon: Camera,
     href: "/dashboard/disease-detection",
     color: "bg-destructive",
   },
   {
     title: "Market Prices",
     description: "View current crop prices",
     icon: Coins,
     href: "/dashboard/market-prices",
     color: "bg-gold",
   },
 ];
 
 const Dashboard = () => {
   return (
     <div className="min-h-screen bg-background">
       <DashboardHeader
         title="Dashboard"
         subtitle="Welcome back! Here's your farm overview."
       />
 
       <div className="p-6 space-y-6">
         {/* Stats Grid */}
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
           {stats.map((stat, index) => (
             <motion.div
               key={stat.title}
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.4, delay: index * 0.1 }}
             >
               <Card className="card-stat">
                 <CardContent className="p-5">
                   <div className="flex items-start justify-between">
                     <div>
                       <p className="text-sm text-muted-foreground mb-1">
                         {stat.title}
                       </p>
                       <p className="text-3xl font-display font-bold text-foreground">
                         {stat.value}
                       </p>
                       <div
                         className={`flex items-center gap-1 mt-2 text-sm ${
                           stat.trend === "up" ? "text-success" : "text-destructive"
                         }`}
                       >
                         {stat.trend === "up" ? (
                           <ArrowUpRight className="w-4 h-4" />
                         ) : (
                           <ArrowDownRight className="w-4 h-4" />
                         )}
                         <span>{stat.change} this month</span>
                       </div>
                     </div>
                     <div
                       className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}
                     >
                       <stat.icon className="w-6 h-6 text-primary-foreground" />
                     </div>
                   </div>
                 </CardContent>
               </Card>
             </motion.div>
           ))}
         </div>
 
         {/* Weather & Quick Actions */}
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           {/* Weather Card */}
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.4, delay: 0.4 }}
           >
             <Card className="h-full bg-gradient-to-br from-primary to-green-dark text-primary-foreground">
               <CardContent className="p-6">
                 <div className="flex items-center justify-between mb-6">
                   <div>
                     <p className="text-primary-foreground/80 text-sm">
                       Current Weather
                     </p>
                     <p className="text-sm text-primary-foreground/60">
                       Farm Location
                     </p>
                   </div>
                   <Cloud className="w-12 h-12 text-primary-foreground/80" />
                 </div>
                 <div className="text-5xl font-display font-bold mb-4">28°C</div>
                 <div className="grid grid-cols-3 gap-4 pt-4 border-t border-primary-foreground/20">
                   <div className="flex items-center gap-2">
                     <Thermometer className="w-4 h-4 text-primary-foreground/70" />
                     <div>
                       <p className="text-xs text-primary-foreground/60">Feels</p>
                       <p className="font-medium">30°C</p>
                     </div>
                   </div>
                   <div className="flex items-center gap-2">
                     <Droplet className="w-4 h-4 text-primary-foreground/70" />
                     <div>
                       <p className="text-xs text-primary-foreground/60">Humidity</p>
                       <p className="font-medium">65%</p>
                     </div>
                   </div>
                   <div className="flex items-center gap-2">
                     <Wind className="w-4 h-4 text-primary-foreground/70" />
                     <div>
                       <p className="text-xs text-primary-foreground/60">Wind</p>
                       <p className="font-medium">12 km/h</p>
                     </div>
                   </div>
                 </div>
               </CardContent>
             </Card>
           </motion.div>
 
           {/* Quick Actions */}
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.4, delay: 0.5 }}
             className="lg:col-span-2"
           >
             <Card className="h-full">
               <CardHeader>
                 <CardTitle className="text-lg font-display">Quick Actions</CardTitle>
               </CardHeader>
               <CardContent>
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                   {quickActions.map((action) => (
                     <Link
                       key={action.title}
                       to={action.href}
                       className="group p-4 rounded-xl border border-border hover:border-primary/30 hover:shadow-md transition-all duration-300 text-center"
                     >
                       <div
                         className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}
                       >
                         <action.icon className="w-6 h-6 text-primary-foreground" />
                       </div>
                       <h4 className="font-medium text-foreground text-sm mb-1">
                         {action.title}
                       </h4>
                       <p className="text-xs text-muted-foreground">
                         {action.description}
                       </p>
                     </Link>
                   ))}
                 </div>
               </CardContent>
             </Card>
           </motion.div>
         </div>
 
         {/* Charts */}
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           {/* Yield Chart */}
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.4, delay: 0.6 }}
             className="lg:col-span-2"
           >
             <Card>
               <CardHeader>
                 <CardTitle className="text-lg font-display">
                   Yield Performance
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <div className="h-72">
                   <ResponsiveContainer width="100%" height="100%">
                     <AreaChart data={yieldData}>
                       <defs>
                         <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#166534" stopOpacity={0.3} />
                           <stop offset="95%" stopColor="#166534" stopOpacity={0} />
                         </linearGradient>
                         <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                           <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                         </linearGradient>
                       </defs>
                       <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                       <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} />
                       <YAxis stroke="#9CA3AF" fontSize={12} />
                       <Tooltip
                         contentStyle={{
                           backgroundColor: "#fff",
                           border: "1px solid #E5E7EB",
                           borderRadius: "8px",
                         }}
                       />
                       <Area
                         type="monotone"
                         dataKey="actual"
                         stroke="#166534"
                         strokeWidth={2}
                         fillOpacity={1}
                         fill="url(#colorActual)"
                         name="Actual Yield"
                       />
                       <Area
                         type="monotone"
                         dataKey="predicted"
                         stroke="#F59E0B"
                         strokeWidth={2}
                         strokeDasharray="5 5"
                         fillOpacity={1}
                         fill="url(#colorPredicted)"
                         name="Predicted Yield"
                       />
                     </AreaChart>
                   </ResponsiveContainer>
                 </div>
               </CardContent>
             </Card>
           </motion.div>
 
           {/* Crop Distribution */}
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.4, delay: 0.7 }}
           >
             <Card>
               <CardHeader>
                 <CardTitle className="text-lg font-display">Crop Distribution</CardTitle>
               </CardHeader>
               <CardContent>
                 <div className="h-52">
                   <ResponsiveContainer width="100%" height="100%">
                     <PieChart>
                       <Pie
                         data={cropDistribution}
                         cx="50%"
                         cy="50%"
                         innerRadius={50}
                         outerRadius={80}
                         paddingAngle={2}
                         dataKey="value"
                       >
                         {cropDistribution.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={entry.color} />
                         ))}
                       </Pie>
                       <Tooltip />
                     </PieChart>
                   </ResponsiveContainer>
                 </div>
                 <div className="flex flex-wrap justify-center gap-3 mt-4">
                   {cropDistribution.map((item) => (
                     <div key={item.name} className="flex items-center gap-2">
                       <div
                         className="w-3 h-3 rounded-full"
                         style={{ backgroundColor: item.color }}
                       />
                       <span className="text-xs text-muted-foreground">
                         {item.name} ({item.value}%)
                       </span>
                     </div>
                   ))}
                 </div>
               </CardContent>
             </Card>
           </motion.div>
         </div>
       </div>
     </div>
   );
 };
 
 export default Dashboard;