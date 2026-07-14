 import { motion } from "framer-motion";
 import { Link } from "react-router-dom";
 import { Button } from "@/components/ui/button";
 import {
   Sprout,
   Shield,
   TrendingUp,
   Droplets,
   Camera,
   LayoutDashboard,
   ArrowRight,
 } from "lucide-react";
 
 const modules = [
   {
     icon: Sprout,
     title: "Crop Suitability Module",
     description:
       "Input your soil texture, water availability, season, and location. Our AI analyzes conditions to recommend the most suitable crops with fertilizer guidance.",
     features: ["Soil Analysis", "Season Matching", "Fertilizer Guidance", "Suitability Score"],
     gradient: "from-green to-green-light",
     link: "/dashboard/crop-suitability",
   },
   {
     icon: Shield,
     title: "Risk Assessment Module",
     description:
       "Real-time weather integration to assess crop risk levels. Get warnings and understand risk factors before they impact your harvest.",
     features: ["Weather Integration", "Risk Level Analysis", "Early Warnings", "Factor Breakdown"],
     gradient: "from-warning to-gold-light",
     link: "/dashboard/risk-assessment",
   },
   {
     icon: TrendingUp,
     title: "Yield Prediction Module",
     description:
       "Predict expected crop yield and estimate potential loss percentage. Identify major contributing factors to maximize your harvest.",
     features: ["Yield Estimation", "Loss Prediction", "Risk Factors", "Visual Reports"],
     gradient: "from-info to-primary",
     link: "/dashboard/yield-prediction",
   },
   {
     icon: Droplets,
     title: "Resource Planning Module",
     description:
       "Optimize your fertilizer and irrigation usage. Get cost-effective recommendations to reduce waste and improve efficiency.",
     features: ["Fertilizer Planning", "Irrigation Schedule", "Cost Analysis", "Waste Reduction"],
     gradient: "from-green-light to-green",
     link: "/dashboard/resource-planning",
   },
   {
     icon: Camera,
     title: "AgroVision AI - Disease Detection",
     description:
       "Upload images of crop leaves for instant disease detection. Get disease name, severity level, causes, and treatment recommendations.",
     features: ["Image Analysis", "Disease Identification", "Severity Rating", "Treatment Advisory"],
     gradient: "from-destructive to-warning",
     link: "/dashboard/disease-detection",
   },
   {
     icon: LayoutDashboard,
     title: "Analytics Dashboard",
     description:
       "Comprehensive view of your farm's health. Track crop lifecycle, view risk trends, and monitor yield predictions all in one place.",
     features: ["Crop Lifecycle", "Trend Analysis", "Health Insights", "Export Reports"],
     gradient: "from-primary to-green-dark",
     link: "/dashboard",
   },
 ];
 
 const ModulesSection = () => {
   return (
     <section id="modules" className="py-20 md:py-28 bg-secondary/30">
       <div className="container mx-auto px-4">
         {/* Section Header */}
         <motion.div
           initial={{ opacity: 0, y: 20 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
           transition={{ duration: 0.6 }}
           className="text-center max-w-3xl mx-auto mb-16"
         >
           <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground mb-6">
             Powerful <span className="text-[#F59E0B]">AI Modules</span>
           </h2>
           <p className="text-lg text-muted-foreground leading-relaxed">
             Six integrated modules working together to provide comprehensive 
             agricultural intelligence for every stage of your farming journey.
           </p>
         </motion.div>
 
         {/* Modules Grid */}
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           {modules.map((module, index) => (
             <motion.div
               key={module.title}
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               transition={{ duration: 0.5, delay: index * 0.1 }}
               className="card-module"
             >
               {/* Header with Icon */}
               <div className={`bg-gradient-to-r ${module.gradient} p-6 flex items-center gap-4`}>
                 <div className="w-14 h-14 rounded-xl bg-primary-foreground/20 backdrop-blur-sm flex items-center justify-center">
                   <module.icon className="w-7 h-7 text-primary-foreground" />
                 </div>
                 <h3 className="text-xl font-display font-bold text-primary-foreground">
                   {module.title}
                 </h3>
               </div>
 
               {/* Content */}
               <div className="p-6">
                 <p className="text-muted-foreground mb-5 leading-relaxed">
                   {module.description}
                 </p>
 
                 {/* Feature Tags */}
                 <div className="flex flex-wrap gap-2 mb-6">
                   {module.features.map((feature) => (
                     <span
                       key={feature}
                       className="px-3 py-1 text-sm bg-secondary rounded-full text-secondary-foreground"
                     >
                       {feature}
                     </span>
                   ))}
                 </div>
 
                 {/* CTA */}
                 <Link to={module.link}>
                   <Button
                     variant="ghost"
                     className="group text-primary hover:text-primary hover:bg-primary/10"
                   >
                     Learn More
                     <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                   </Button>
                 </Link>
               </div>
             </motion.div>
           ))}
         </div>
       </div>
     </section>
   );
 };
 
 export default ModulesSection;