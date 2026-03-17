import { useEffect, useState } from "react";
import { Bell, Search, User, Globe, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { apiGet } from "@/lib/api";
import { useNavigate } from "react-router-dom";

const DashboardHeader = ({ title, subtitle }) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const loadCount = async () => {
      try {
        const data = await apiGet("/api/notifications");
        if (!isMounted) return;
        setNotificationCount(typeof data.unreadCount === "number" ? data.unreadCount : (data.notifications || []).filter((n) => !n.read).length);
      } catch {
        if (!isMounted) return;
        setNotificationCount(0);
      }
    };
    loadCount();
    const onUpdated = () => loadCount();
    window.addEventListener("agrocare:notifications-updated", onUpdated);
    const interval = window.setInterval(loadCount, 20000);
    return () => {
      isMounted = false;
      window.removeEventListener("agrocare:notifications-updated", onUpdated);
      window.clearInterval(interval);
    };
  }, []);

  return (
     <header className="bg-card border-b border-border px-4 sm:px-6 py-4">
       <div className="flex items-center justify-between gap-4">
         {/* Title */}
         <div className="min-w-0 flex items-center gap-3">
           <Button
             type="button"
             variant="ghost"
             size="icon"
             className="lg:hidden"
             aria-label="Open menu"
             onClick={() => window.dispatchEvent(new CustomEvent("agrocare:toggle-sidebar"))}
           >
             <Menu className="w-5 h-5" />
           </Button>
           <div className="min-w-0">
           <h1 className="text-2xl font-display font-bold text-foreground">
             {title}
           </h1>
           {subtitle && (
             <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
           )}
           </div>
         </div>

         {/* Right Section */}
         <div className="flex items-center gap-2 sm:gap-4">
           {/* Search */}
           <div className="relative hidden md:block">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input
               placeholder="Search..."
               className="pl-9 w-64 h-10 bg-background"
             />
           </div>

           {/* Language Toggle */}
           <DropdownMenu>
             <DropdownMenuTrigger asChild>
               <Button variant="ghost" size="icon" className="relative">
                 <Globe className="w-5 h-5" />
               </Button>
             </DropdownMenuTrigger>
             <DropdownMenuContent align="end">
               <DropdownMenuLabel>Language</DropdownMenuLabel>
               <DropdownMenuSeparator />
               <DropdownMenuItem>English</DropdownMenuItem>
               <DropdownMenuItem>हिंदी (Hindi)</DropdownMenuItem>
               <DropdownMenuItem>தமிழ் (Tamil)</DropdownMenuItem>
               <DropdownMenuItem>తెలుగు (Telugu)</DropdownMenuItem>
             </DropdownMenuContent>
           </DropdownMenu>

           {/* Notifications */}
           <Button
             variant="ghost"
             size="icon"
             className="relative"
             onClick={() => navigate("/dashboard/alerts")}
             aria-label="Smart Alerts"
           >
             <Bell className="w-5 h-5" />
             {notificationCount > 0 && (
               <span className="absolute -top-1 -right-1 min-w-[1.25rem] h-5 px-1 bg-destructive text-destructive-foreground text-[10px] rounded-full flex items-center justify-center">
                 {notificationCount}
               </span>
             )}
           </Button>

           {/* User Menu - shows logged-in user name (e.g. Ranjith) */}
           <DropdownMenu>
             <DropdownMenuTrigger asChild>
               <Button variant="ghost" className="flex items-center gap-2">
                 <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                   <User className="w-4 h-4 text-primary-foreground" />
                 </div>
                 <span className="hidden md:block font-medium">{user?.displayName || user?.username || "Farmer"}</span>
               </Button>
             </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
               <DropdownMenuLabel>My Account</DropdownMenuLabel>
               <DropdownMenuSeparator />
               <DropdownMenuItem onClick={() => navigate("/dashboard/profile")}>Profile</DropdownMenuItem>
               <DropdownMenuItem onClick={() => navigate("/dashboard/settings")}>Settings</DropdownMenuItem>
               <DropdownMenuItem
                 onClick={() => {
                   window.dispatchEvent(new CustomEvent("agrocare:open-chatbot"));
                 }}
               >
                 Help Center
               </DropdownMenuItem>
               <DropdownMenuSeparator />
               <DropdownMenuItem className="text-destructive" onClick={() => signOut()}>
                 Sign Out
               </DropdownMenuItem>
             </DropdownMenuContent>
           </DropdownMenu>
         </div>
       </div>
     </header>
   );
 };
 
 export default DashboardHeader;