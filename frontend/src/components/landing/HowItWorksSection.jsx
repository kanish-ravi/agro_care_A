 import { motion } from "framer-motion";
 import { UserPlus, Settings, Sparkles, TrendingUp } from "lucide-react";
 
 const steps = [
   {
     number: "01",
     icon: UserPlus,
     title: "Create Account",
     description: "Sign up with your details and set up your farm profile with basic information.",
   },
   {
     number: "02",
     icon: Settings,
     title: "Input Farm Data",
     description: "Enter your soil type, location, water availability, and current crop conditions.",
   },
   {
     number: "03",
     icon: Sparkles,
     title: "Get AI Analysis",
     description: "Our AI processes your data against weather, market, and agricultural databases.",
   },
   {
     number: "04",
     icon: TrendingUp,
     title: "Make Better Decisions",
     description: "Receive actionable insights, predictions, and recommendations for your farm.",
   },
 ];
 
 const HowItWorksSection = () => {
   return (
     <section id="how-it-works" className="py-20 md:py-28 bg-background">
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
             How <span className="text-primary">AGROCARE AI</span> Works
           </h2>
           <p className="text-lg text-muted-foreground leading-relaxed">
             Simple steps to transform your farming with artificial intelligence
           </p>
         </motion.div>
 
         {/* Steps */}
         <div className="relative">
           {/* Connection Line */}
           <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-primary transform -translate-y-1/2 rounded-full" />
 
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
             {steps.map((step, index) => (
               <motion.div
                 key={step.number}
                 initial={{ opacity: 0, y: 20 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true }}
                 transition={{ duration: 0.5, delay: index * 0.15 }}
                 className="relative"
               >
                 <div className="bg-card rounded-2xl p-8 text-center border border-border shadow-md hover:shadow-lg transition-shadow relative z-10">
                   {/* Step Number Badge */}
                   <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                     <div className="w-12 h-8 bg-accent rounded-full flex items-center justify-center shadow-gold">
                       <span className="text-sm font-bold text-accent-foreground">
                         {step.number}
                       </span>
                     </div>
                   </div>
 
                   {/* Icon */}
                   <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6 mt-4">
                     <step.icon className="w-10 h-10 text-primary" />
                   </div>
 
                   {/* Content */}
                   <h3 className="text-xl font-display font-semibold text-foreground mb-3">
                     {step.title}
                   </h3>
                   <p className="text-muted-foreground leading-relaxed">
                     {step.description}
                   </p>
                 </div>
               </motion.div>
             ))}
           </div>
         </div>
       </div>
     </section>
   );
 };
 
 export default HowItWorksSection;