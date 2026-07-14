 import { useState } from "react";
 import { Link } from "react-router-dom";
 import { Button } from "@/components/ui/button";
 import { Menu, X, Leaf, ChevronDown } from "lucide-react";
 import { motion, AnimatePresence } from "framer-motion";
 
 const Navbar = () => {
   const [isOpen, setIsOpen] = useState(false);
 
   const navLinks = [
     { name: "Features", href: "#features" },
     { name: "Modules", href: "#modules" },
     { name: "How It Works", href: "#how-it-works" },
     { name: "About", href: "#about" },
   ];
 
   return (
     <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
       <div className="container mx-auto px-4">
         <div className="flex items-center justify-between h-16 md:h-20">
           {/* Logo */}
           <Link to="/" className="flex items-center gap-2 group">
             <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-green group-hover:scale-105 transition-transform">
               <Leaf className="w-6 h-6 text-primary-foreground" />
             </div>
             <div className="flex flex-col">
               <span className="font-display font-bold text-lg text-foreground leading-tight">
                 AGROCARE
               </span>
               <span className="text-xs font-semibold text-[#F59E0B]">AI Platform</span>
             </div>
           </Link>
 
           {/* Desktop Navigation */}
           <div className="hidden md:flex items-center gap-8">
             {navLinks.map((link) => (
               <a
                 key={link.name}
                 href={link.href}
                 className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
               >
                 {link.name}
               </a>
             ))}
           </div>
 
           {/* Desktop CTA */}
           <div className="hidden md:flex items-center gap-3">
             <Link to="/auth">
               <Button variant="ghost" size="sm">
                 Sign In
               </Button>
             </Link>
             <Link to="/auth?mode=register">
               <Button size="sm" className="bg-primary hover:bg-primary/90 shadow-green">
                 Get Started
               </Button>
             </Link>
           </div>
 
           {/* Mobile Menu Button */}
           <button
             onClick={() => setIsOpen(!isOpen)}
             className="md:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
           >
             {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
           </button>
         </div>
       </div>
 
       {/* Mobile Menu */}
       <AnimatePresence>
         {isOpen && (
           <motion.div
             initial={{ opacity: 0, height: 0 }}
             animate={{ opacity: 1, height: "auto" }}
             exit={{ opacity: 0, height: 0 }}
             className="md:hidden bg-background border-b border-border"
           >
             <div className="container mx-auto px-4 py-4 space-y-3">
               {navLinks.map((link) => (
                 <a
                   key={link.name}
                   href={link.href}
                   onClick={() => setIsOpen(false)}
                   className="block py-2 text-foreground hover:text-primary transition-colors"
                 >
                   {link.name}
                 </a>
               ))}
               <div className="pt-4 flex flex-col gap-2 border-t border-border">
                 <Link to="/auth" onClick={() => setIsOpen(false)}>
                   <Button variant="outline" className="w-full">
                     Sign In
                   </Button>
                 </Link>
                 <Link to="/auth?mode=register" onClick={() => setIsOpen(false)}>
                   <Button className="w-full bg-primary">Get Started</Button>
                 </Link>
               </div>
             </div>
           </motion.div>
         )}
       </AnimatePresence>
     </nav>
   );
 };
 
 export default Navbar;