 import { motion } from "framer-motion";
 import {
   Sprout,
   AlertTriangle,
   TrendingDown,
   Droplets,
   Camera,
   BarChart3,
   Coins,
   Bell,
   Globe,
   Sparkles,
 } from "lucide-react";
 
 const features = [
   {
     icon: Sprout,
     title: "Crop Suitability",
     description: "AI recommends the best crops based on your soil, water, and seasonal conditions.",
     color: "bg-green",
   },
   {
     icon: AlertTriangle,
     title: "Risk Assessment",
     description: "Real-time weather analysis to predict and prevent crop damage.",
     color: "bg-warning",
   },
   {
     icon: TrendingDown,
     title: "Yield Prediction",
     description: "Estimate harvest outcomes and identify potential yield loss factors.",
     color: "bg-info",
   },
   {
     icon: Droplets,
     title: "Resource Planning",
     description: "Optimize fertilizer and water usage for cost-effective farming.",
     color: "bg-green-light",
   },
   {
     icon: Camera,
     title: "Disease Detection",
     description: "Upload leaf images for instant AI-powered disease diagnosis.",
     color: "bg-destructive",
   },
   {
     icon: BarChart3,
     title: "Analytics Dashboard",
     description: "Visual insights on crop lifecycle, trends, and health status.",
     color: "bg-primary",
   },
   {
     icon: Coins,
     title: "Market Prices",
     description: "Live market data and profit estimation before you plant.",
     color: "bg-gold",
   },
   {
     icon: Bell,
     title: "Smart Alerts",
     description: "Timely notifications for weather, disease risks, and farming tasks.",
     color: "bg-warning",
   },
   {
     icon: Globe,
     title: "Multi-Language",
     description: "Available in English and regional languages for easy access.",
     color: "bg-secondary-foreground",
   },
 ];
 
 const FeaturesSection = () => {
   return (
     <section id="features" className="py-20 md:py-28 bg-background">
       <div className="container mx-auto px-4">
         {/* Section Header */}
         <motion.div
           initial={{ opacity: 0, y: 20 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
           transition={{ duration: 0.6 }}
           className="text-center max-w-3xl mx-auto mb-16"
         >
           <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
             <Sparkles className="w-4 h-4 text-primary" />
             <span className="text-sm font-medium text-primary">Powerful Features</span>
           </div>
           <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground mb-6">
             Everything You Need for{" "}
             <span className="text-primary">Smart Farming</span>
           </h2>
           <p className="text-lg text-muted-foreground leading-relaxed">
             From crop selection to harvest, AGROCARE AI provides intelligent 
             tools to help you make better decisions at every step.
           </p>
         </motion.div>
 
         {/* Features Grid */}
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
           {features.map((feature, index) => (
             <motion.div
               key={feature.title}
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               transition={{ duration: 0.5, delay: index * 0.1 }}
               className="card-feature group cursor-pointer"
             >
               <div
                 className={`w-14 h-14 rounded-xl ${feature.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}
               >
                 <feature.icon className="w-7 h-7 text-primary-foreground" />
               </div>
               <h3 className="text-xl font-display font-semibold text-foreground mb-3">
                 {feature.title}
               </h3>
               <p className="text-muted-foreground leading-relaxed">
                 {feature.description}
               </p>
             </motion.div>
           ))}
         </div>
       </div>
     </section>
   );
 };
 
 export default FeaturesSection;