 import { motion } from "framer-motion";
 import { Link } from "react-router-dom";
 import { Button } from "@/components/ui/button";
 import { ArrowRight, Leaf, CheckCircle } from "lucide-react";
 
 const benefits = [
   "Free trial for 14 days",
   "No credit card required",
   "Cancel anytime",
   "24/7 AI support",
 ];
 
 const CTASection = () => {
   return (
     <section className="py-20 md:py-28 relative overflow-hidden">
       {/* Background */}
       <div className="absolute inset-0 bg-hero-gradient" />
       <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4xKSIvPjwvc3ZnPg==')] opacity-50" />
 
       <div className="container mx-auto px-4 relative z-10">
         <div className="max-w-4xl mx-auto text-center">
           {/* Icon */}
           <motion.div
             initial={{ opacity: 0, scale: 0.8 }}
             whileInView={{ opacity: 1, scale: 1 }}
             viewport={{ once: true }}
             transition={{ duration: 0.5 }}
             className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-accent/20 backdrop-blur-sm border border-accent/30 mb-8"
           >
             <Leaf className="w-10 h-10 text-accent" />
           </motion.div>
 
           {/* Heading */}
           <motion.h2
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.6 }}
             className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-primary-foreground mb-6"
           >
             Ready to Transform Your Farm with{" "}
             <span className="text-accent">AI Intelligence?</span>
           </motion.h2>
 
           {/* Subtitle */}
           <motion.p
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.6, delay: 0.1 }}
             className="text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-2xl mx-auto"
           >
             Join thousands of farmers already using AGROCARE AI to make smarter 
             decisions and increase their harvest yields.
           </motion.p>
 
           {/* Benefits */}
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.6, delay: 0.2 }}
             className="flex flex-wrap justify-center gap-4 mb-10"
           >
             {benefits.map((benefit) => (
               <div
                 key={benefit}
                 className="flex items-center gap-2 text-primary-foreground/90"
               >
                 <CheckCircle className="w-5 h-5 text-accent" />
                 <span className="text-sm font-medium">{benefit}</span>
               </div>
             ))}
           </motion.div>
 
           {/* CTA Button */}
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.6, delay: 0.3 }}
           >
             <Link to="/auth?mode=register">
               <Button size="lg" className="btn-hero group animate-pulse-glow">
                 Start Your Free Trial
                 <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
               </Button>
             </Link>
           </motion.div>
         </div>
       </div>
     </section>
   );
 };
 
 export default CTASection;