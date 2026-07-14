 import { Link } from "react-router-dom";
 import { Leaf, Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Youtube } from "lucide-react";
 
 const Footer = () => {
   const currentYear = new Date().getFullYear();
 
   const footerLinks = {
     product: [
       { name: "Features", href: "#features" },
       { name: "Modules", href: "#modules" },
       { name: "Pricing", href: "#pricing" },
       { name: "API", href: "#api" },
     ],
     company: [
       { name: "About Us", href: "#about" },
       { name: "Careers", href: "#careers" },
       { name: "Blog", href: "#blog" },
       { name: "Press", href: "#press" },
     ],
     support: [
       { name: "Help Center", href: "#help" },
       { name: "Contact", href: "#contact" },
       { name: "Documentation", href: "#docs" },
       { name: "Training", href: "#training" },
     ],
     legal: [
       { name: "Privacy Policy", href: "#privacy" },
       { name: "Terms of Service", href: "#terms" },
       { name: "Cookie Policy", href: "#cookies" },
     ],
   };
 
   const socialLinks = [
     { icon: Facebook, href: "#", label: "Facebook" },
     { icon: Twitter, href: "#", label: "Twitter" },
     { icon: Linkedin, href: "#", label: "LinkedIn" },
     { icon: Youtube, href: "#", label: "YouTube" },
   ];
 
   return (
     <footer className="bg-green-dark text-primary-foreground">
       <div className="container mx-auto px-4">
         {/* Main Footer */}
         <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12">
           {/* Brand Column */}
           <div className="lg:col-span-2">
             <Link to="/" className="flex items-center gap-2 mb-6">
               <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                 <Leaf className="w-6 h-6 text-accent-foreground" />
               </div>
               <div className="flex flex-col">
                 <span className="font-display font-bold text-lg leading-tight">
                   AGROCARE
                 </span>
                 <span className="text-xs font-semibold text-[#F59E0B]">AI Platform</span>
               </div>
             </Link>
             <p className="text-primary-foreground/70 mb-6 leading-relaxed max-w-xs">
               Empowering farmers with AI-driven insights for smarter crop planning, 
               risk assessment, and resource optimization.
             </p>
             {/* Contact Info */}
             <div className="space-y-3">
               <div className="flex items-center gap-3 text-sm text-primary-foreground/70">
                 <Mail className="w-4 h-4" />
                 <span>support@agrocare.ai</span>
               </div>
               <div className="flex items-center gap-3 text-sm text-primary-foreground/70">
                 <Phone className="w-4 h-4" />
                 <span>+1 (800) AGROCARE</span>
               </div>
               <div className="flex items-center gap-3 text-sm text-primary-foreground/70">
                 <MapPin className="w-4 h-4" />
                 <span>Agricultural District, Farm City</span>
               </div>
             </div>
           </div>
 
           {/* Links Columns */}
           <div>
             <h4 className="font-display font-semibold mb-4">Product</h4>
             <ul className="space-y-3">
               {footerLinks.product.map((link) => (
                 <li key={link.name}>
                   <a
                     href={link.href}
                     className="text-sm text-primary-foreground/70 hover:text-accent transition-colors"
                   >
                     {link.name}
                   </a>
                 </li>
               ))}
             </ul>
           </div>
 
           <div>
             <h4 className="font-display font-semibold mb-4">Company</h4>
             <ul className="space-y-3">
               {footerLinks.company.map((link) => (
                 <li key={link.name}>
                   <a
                     href={link.href}
                     className="text-sm text-primary-foreground/70 hover:text-accent transition-colors"
                   >
                     {link.name}
                   </a>
                 </li>
               ))}
             </ul>
           </div>
 
           <div>
             <h4 className="font-display font-semibold mb-4">Support</h4>
             <ul className="space-y-3">
               {footerLinks.support.map((link) => (
                 <li key={link.name}>
                   <a
                     href={link.href}
                     className="text-sm text-primary-foreground/70 hover:text-accent transition-colors"
                   >
                     {link.name}
                   </a>
                 </li>
               ))}
             </ul>
           </div>
 
           <div>
             <h4 className="font-display font-semibold mb-4">Legal</h4>
             <ul className="space-y-3">
               {footerLinks.legal.map((link) => (
                 <li key={link.name}>
                   <a
                     href={link.href}
                     className="text-sm text-primary-foreground/70 hover:text-accent transition-colors"
                   >
                     {link.name}
                   </a>
                 </li>
               ))}
             </ul>
           </div>
         </div>
 
         {/* Bottom Bar */}
         <div className="py-6 border-t border-primary-foreground/10 flex flex-col md:flex-row justify-between items-center gap-4">
           <p className="text-sm text-primary-foreground/60">
             © {currentYear} AGROCARE AI. All rights reserved.
           </p>
           <div className="flex items-center gap-4">
             {socialLinks.map((social) => (
               <a
                 key={social.label}
                 href={social.href}
                 aria-label={social.label}
                 className="w-10 h-10 rounded-lg bg-primary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors"
               >
                 <social.icon className="w-5 h-5" />
               </a>
             ))}
           </div>
         </div>
       </div>
     </footer>
   );
 };
 
 export default Footer;