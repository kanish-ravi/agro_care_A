 import { useState } from "react";
 import { motion } from "framer-motion";
 import DashboardHeader from "@/components/dashboard/DashboardHeader";
 import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
 import { Button } from "@/components/ui/button";
 import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
 import {
   Bell,
   Cloud,
   Bug,
   Droplets,
   AlertTriangle,
   CheckCircle,
   Clock,
   X,
 } from "lucide-react";
 
const mockAlerts = [
   {
     id: "1",
     type: "weather",
     title: "Heavy Rainfall Expected",
     message: "Heavy rainfall predicted in your area for next 3 days. Consider drainage measures.",
     severity: "warning",
     time: "2 hours ago",
     read: false,
   },
   {
     id: "2",
     type: "disease",
     title: "High Disease Risk Alert",
     message: "Humidity levels indicate increased risk of fungal infections. Apply preventive measures.",
     severity: "critical",
     time: "5 hours ago",
     read: false,
   },
   {
     id: "3",
     type: "resource",
     title: "Irrigation Reminder",
     message: "Your wheat field is due for irrigation based on soil moisture analysis.",
     severity: "info",
     time: "1 day ago",
     read: true,
   },
   {
     id: "4",
     type: "weather",
     title: "Temperature Drop Warning",
     message: "Night temperature expected to drop below 10°C. Protect sensitive crops.",
     severity: "warning",
     time: "1 day ago",
     read: true,
   },
   {
     id: "5",
     type: "resource",
     title: "Fertilizer Application Due",
     message: "Based on crop growth stage, nitrogen fertilizer application recommended.",
     severity: "info",
     time: "2 days ago",
     read: true,
   },
   {
     id: "6",
     type: "general",
     title: "Market Price Update",
     message: "Wheat prices have increased by 5% in the last week. Good time to plan sales.",
     severity: "info",
     time: "3 days ago",
     read: true,
   },
 ];
 
 const Alerts = () => {
   const [alerts, setAlerts] = useState(mockAlerts);
   const [activeTab, setActiveTab] = useState("all");
 
  const getAlertIcon = (type) => {
     switch (type) {
       case "weather":
         return Cloud;
       case "disease":
         return Bug;
       case "resource":
         return Droplets;
       default:
         return Bell;
     }
   };
 
  const getSeverityColor = (severity) => {
     switch (severity) {
       case "critical":
         return "bg-destructive/10 border-destructive/30 text-destructive";
       case "warning":
         return "bg-warning/10 border-warning/30 text-warning";
       default:
         return "bg-info/10 border-info/30 text-info";
     }
   };
 
  const markAsRead = (id) => {
     setAlerts(
       alerts.map((alert) =>
         alert.id === id ? { ...alert, read: true } : alert
       )
     );
   };
 
  const dismissAlert = (id) => {
     setAlerts(alerts.filter((alert) => alert.id !== id));
   };
 
   const filteredAlerts =
     activeTab === "all"
       ? alerts
       : activeTab === "unread"
       ? alerts.filter((a) => !a.read)
       : alerts.filter((a) => a.type === activeTab);
 
   const unreadCount = alerts.filter((a) => !a.read).length;
 
   return (
     <div className="min-h-screen bg-background">
       <DashboardHeader
         title="Smart Alerts"
         subtitle="Stay informed with weather, disease, and farm notifications"
       />
 
       <div className="p-6">
         <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.5 }}
         >
           <Card>
             <CardHeader>
               <div className="flex items-center justify-between">
                 <CardTitle className="flex items-center gap-2">
                   <Bell className="w-5 h-5 text-primary" />
                   Notifications
                   {unreadCount > 0 && (
                     <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-destructive text-destructive-foreground rounded-full">
                       {unreadCount} new
                     </span>
                   )}
                 </CardTitle>
                 <Button variant="outline" size="sm">
                   Mark all as read
                 </Button>
               </div>
             </CardHeader>
             <CardContent>
               <Tabs value={activeTab} onValueChange={setActiveTab}>
                 <TabsList className="mb-6">
                   <TabsTrigger value="all">All</TabsTrigger>
                   <TabsTrigger value="unread">Unread</TabsTrigger>
                   <TabsTrigger value="weather">Weather</TabsTrigger>
                   <TabsTrigger value="disease">Disease</TabsTrigger>
                   <TabsTrigger value="resource">Resource</TabsTrigger>
                 </TabsList>
 
                 <TabsContent value={activeTab} className="space-y-3">
                   {filteredAlerts.length === 0 ? (
                     <div className="text-center py-12">
                       <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
                         <CheckCircle className="w-8 h-8 text-muted-foreground" />
                       </div>
                       <h3 className="text-lg font-medium text-foreground mb-2">
                         All caught up!
                       </h3>
                       <p className="text-muted-foreground">
                         No alerts in this category.
                       </p>
                     </div>
                   ) : (
                     filteredAlerts.map((alert, index) => {
                       const Icon = getAlertIcon(alert.type);
                       return (
                         <motion.div
                           key={alert.id}
                           initial={{ opacity: 0, y: 10 }}
                           animate={{ opacity: 1, y: 0 }}
                           transition={{ duration: 0.3, delay: index * 0.05 }}
                           className={`p-4 rounded-xl border ${
                             !alert.read
                               ? "bg-primary/5 border-primary/20"
                               : "border-border"
                           }`}
                         >
                           <div className="flex items-start gap-4">
                             <div
                               className={`w-10 h-10 rounded-xl flex items-center justify-center ${getSeverityColor(
                                 alert.severity
                               )}`}
                             >
                               <Icon className="w-5 h-5" />
                             </div>
 
                             <div className="flex-1 min-w-0">
                               <div className="flex items-center gap-2 mb-1">
                                 <h4 className="font-semibold text-foreground">
                                   {alert.title}
                                 </h4>
                                 {!alert.read && (
                                   <span className="w-2 h-2 rounded-full bg-primary" />
                                 )}
                               </div>
                               <p className="text-sm text-muted-foreground mb-2">
                                 {alert.message}
                               </p>
                               <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                 <Clock className="w-3 h-3" />
                                 {alert.time}
                               </div>
                             </div>
 
                             <div className="flex items-center gap-2">
                               {!alert.read && (
                                 <Button
                                   variant="ghost"
                                   size="sm"
                                   onClick={() => markAsRead(alert.id)}
                                 >
                                   Mark read
                                 </Button>
                               )}
                               <Button
                                 variant="ghost"
                                 size="icon"
                                 className="h-8 w-8"
                                 onClick={() => dismissAlert(alert.id)}
                               >
                                 <X className="w-4 h-4" />
                               </Button>
                             </div>
                           </div>
                         </motion.div>
                       );
                     })
                   )}
                 </TabsContent>
               </Tabs>
             </CardContent>
           </Card>
         </motion.div>
       </div>
     </div>
   );
 };
 
 export default Alerts;