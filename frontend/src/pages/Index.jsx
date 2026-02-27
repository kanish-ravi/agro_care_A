 import Navbar from "@/components/landing/Navbar";
 import HeroSection from "@/components/landing/HeroSection";
 import FeaturesSection from "@/components/landing/FeaturesSection";
 import ModulesSection from "@/components/landing/ModulesSection";
 import HowItWorksSection from "@/components/landing/HowItWorksSection";
import ReviewsSection from "@/components/landing/ReviewsSection";
 import CTASection from "@/components/landing/CTASection";
 import Footer from "@/components/landing/Footer";
 
 const Index = () => {
   return (
     <div className="min-h-screen bg-background">
       <Navbar />
       <main>
         <HeroSection />
         <FeaturesSection />
         <ModulesSection />
         <HowItWorksSection />
         <ReviewsSection />
         <CTASection />
       </main>
       <Footer />
     </div>
   );
 };
 
 export default Index;
