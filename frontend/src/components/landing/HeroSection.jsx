 import { motion } from "framer-motion";
 import { Link } from "react-router-dom";
 import { Button } from "@/components/ui/button";
 import { ArrowRight, Play, Leaf, TrendingUp, Shield, Sparkles } from "lucide-react";
 import heroImage from "@/assets/hero-farm.jpg";

const HeroSection = () => {
  const demoVideo = "/AgroCare Demo Video.mp4";
  const stats = [
     { value: "95%", label: "Prediction Accuracy" },
     { value: "∞", label: "Growers Empowered" },
     { value: "30+", label: "Crop Types" },
     { value: "24/7", label: "AI Support" },
   ];
 
  return (
    <section className="relative min-h-[120vh] flex items-center pt-20 overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Agricultural landscape"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-green-dark/95 via-green-dark/80 to-green-dark/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-green-dark/90 via-transparent to-transparent" />
      </div>
 
       {/* Floating Elements */}
       <motion.div
         animate={{ y: [0, -15, 0] }}
         transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
         className="absolute top-1/4 right-[15%] hidden lg:block"
       >
         <div className="w-20 h-20 rounded-2xl bg-accent/20 backdrop-blur-sm border border-accent/30 flex items-center justify-center">
           <TrendingUp className="w-10 h-10 text-accent" />
         </div>
       </motion.div>
 
       <motion.div
         animate={{ y: [0, 15, 0] }}
         transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
         className="absolute bottom-1/3 right-[10%] hidden lg:block"
       >
         <div className="w-16 h-16 rounded-xl bg-success/20 backdrop-blur-sm border border-success/30 flex items-center justify-center">
           <Shield className="w-8 h-8 text-success" />
         </div>
       </motion.div>
 
       <div className="container mx-auto px-4 relative z-10 py-2">
         <div className="max-w-4xl">
           {/* Badge */}
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.6 }}
             className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 border border-accent/30 backdrop-blur-sm mb-6"
           >
             <Sparkles className="w-4 h-4 text-accent" />
             <span className="text-sm font-medium text-accent">
               AI-Powered Agricultural Intelligence
             </span>
           </motion.div>
 
           {/* Main Heading */}
           <motion.h1
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.6, delay: 0.1 }}
             className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-bold text-primary-foreground leading-tight mb-6"
           >
             Grow Smarter with{" "}
             <span className="text-accent">AI-Driven</span>{" "}
             Farming Decisions
           </motion.h1>
 
           {/* Subtitle */}
           <motion.p
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.6, delay: 0.2 }}
             className="text-lg md:text-xl text-primary-foreground/80 max-w-2xl mb-8 leading-relaxed"
           >
             AGROCARE AI helps farmers make data-driven decisions for crop planning, 
             risk assessment, disease detection, and resource optimization. 
             Maximize your yield, minimize your losses.
           </motion.p>
 
           {/* CTA Buttons */}
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.6, delay: 0.3 }}
             className="flex flex-col sm:flex-row gap-4 mb-12"
           >
             <Link to="/auth?mode=register">
               <Button size="lg" className="btn-hero group">
                 Start Free Trial
                 <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
               </Button>
             </Link>
             <a href={demoVideo} target="_blank" rel="noopener noreferrer">
               <Button size="lg" variant="outline" className="btn-hero-outline">
                 <Play className="mr-2 w-5 h-5" />
                 Watch Demo
               </Button>
             </a>
           </motion.div>
 
          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-6 md:gap-8 mb-16"
          >
            {stats.map((stat, index) => (
              <div key={index} className="text-center sm:text-left">
                <div className="text-3xl md:text-4xl font-display font-bold text-accent mb-2">
                  {stat.value}
                </div>
                <div className="text-sm md:text-base font-medium text-primary-foreground drop-shadow-lg">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
         </div>
       </div>
 
      {/* Bottom Wave - Green Theme */}
      <div className="absolute bottom-0 left-0 right-0 z-10">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full"
        >
          <path
            d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
            fill="hsl(142, 64%, 28%)"
          />
        </svg>
      </div>
     </section>
   );
 };
 
 export default HeroSection;