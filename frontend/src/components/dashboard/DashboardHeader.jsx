import { useEffect, useState } from "react";
import { Bell, Search, User, Globe, Menu, Moon, Sun } from "lucide-react";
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
import { useTheme } from "@/contexts/ThemeContext";
import { apiGet } from "@/lib/api";
import { useNavigate } from "react-router-dom";

const DashboardHeader = ({ title, subtitle }) => {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [notificationCount, setNotificationCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let isMounted = true;
    const loadCount = async () => {
      try {
        const data = await apiGet("/api/notifications");
        if (!isMounted) return;
        setNotificationCount(
          typeof data.unreadCount === "number"
            ? data.unreadCount
            : (data.notifications || []).filter((n) => !n.read).length,
        );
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

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    const routes = [
      { keys: ["crop", "current"], path: "/dashboard/current-crop" },
      { keys: ["disease", "leaf"], path: "/dashboard/disease-detection" },
      { keys: ["market", "price"], path: "/dashboard/market-prices" },
      { keys: ["yield"], path: "/dashboard/yield-prediction" },
      { keys: ["risk"], path: "/dashboard/risk-assessment" },
      { keys: ["resource", "water"], path: "/dashboard/resource-planning" },
      { keys: ["alert", "notif"], path: "/dashboard/alerts" },
      { keys: ["journal"], path: "/dashboard/journal" },
      { keys: ["input"], path: "/dashboard/inputs" },
      { keys: ["setting"], path: "/dashboard/settings" },
      { keys: ["profile"], path: "/dashboard/profile" },
      { keys: ["suitab", "planner"], path: "/dashboard/crop-suitability" },
    ];
    const match = routes.find((r) => r.keys.some((k) => q.includes(k)));
    if (match) navigate(match.path);
  };

  return (
    <header className="glass-header sticky top-0 z-30 px-4 sm:px-6 py-3.5">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden rounded-xl"
            aria-label="Open menu"
            onClick={() => window.dispatchEvent(new CustomEvent("agrocare:toggle-sidebar"))}
          >
            <Menu className="w-5 h-5" />
          </Button>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-display font-bold text-foreground truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-muted-foreground mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <form onSubmit={handleSearch} className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search modules..."
              aria-label="Search modules"
              className="pl-9 w-56 lg:w-64 h-10 bg-background/80 rounded-xl border-border/80"
            />
          </form>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-xl" aria-label="Language">
                <Globe className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rounded-xl">
              <DropdownMenuLabel>Language</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>English</DropdownMenuItem>
              <DropdownMenuItem>हिंदी (Hindi)</DropdownMenuItem>
              <DropdownMenuItem>தமிழ் (Tamil)</DropdownMenuItem>
              <DropdownMenuItem>తెలుగు (Telugu)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="icon"
            className="rounded-xl"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-xl"
            onClick={() => navigate("/dashboard/alerts")}
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {notificationCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[1.15rem] h-[1.15rem] px-1 bg-destructive text-destructive-foreground text-[10px] rounded-full flex items-center justify-center font-semibold">
                {notificationCount > 9 ? "9+" : notificationCount}
              </span>
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2 rounded-xl pl-1.5 pr-2 sm:pr-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm">
                  <User className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="hidden md:block font-medium text-sm max-w-[8rem] truncate">
                  {user?.displayName || user?.username || "Farmer"}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 rounded-xl">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate("/dashboard/profile")}>
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/dashboard/settings")}>
                Settings
              </DropdownMenuItem>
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
