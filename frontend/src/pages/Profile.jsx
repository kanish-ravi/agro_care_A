import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Mail, MapPin, Sprout, Leaf } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiGet, apiPost } from "@/lib/api";
import LocationPicker from "@/components/LocationPicker";

const Profile = () => {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [currentCrop, setCurrentCrop] = useState(null);
  const [location, setLocation] = useState(user?.location || null);

  useEffect(() => {
    loadCurrentCrop();
  }, []);

  const loadCurrentCrop = async () => {
    try {
      const data = await apiGet("/api/current-crop");
      if (data.currentCrop) {
        setCurrentCrop(data.currentCrop);
      }
    } catch (e) {
      console.error("Load crop error", e);
    }
  };

  const handleUpdateLocation = async () => {
    if (!location || !location.lat || !location.lon) {
      toast({ title: "Error", description: "Please select a valid location", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const data = await apiPost("/api/profile/update-location", {
        locationName: location.name,
        city: location.city,
        state: location.state,
        country: location.country,
        lat: location.lat,
        lon: location.lon,
      });
      if (data?.user?.location) {
        updateUser({ location: data.user.location });
      }
      toast({ title: "Location Updated", description: "Your location has been updated successfully." });
    } catch (e) {
      toast({ title: "Error", description: e?.message || "Failed to update location", variant: "destructive" });
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Profile" subtitle="Manage your account and settings" />
      <div className="p-4 lg:p-6 max-w-4xl mx-auto space-y-6">
        {/* User Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" /> Account Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Username</Label>
              <Input value={user?.username || ""} disabled className="mt-1" />
            </div>
            <div>
              <Label>Email</Label>
              <Input value={user?.email || ""} disabled className="mt-1" />
            </div>
            <div>
              <Label>Display Name</Label>
              <Input value={user?.displayName || user?.username || ""} disabled className="mt-1" />
            </div>
          </CardContent>
        </Card>

        {/* Location */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" /> Location
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <LocationPicker value={location} onChange={setLocation} />
            <Button onClick={handleUpdateLocation} disabled={isLoading}>
              {isLoading ? "Updating..." : "Update Location"}
            </Button>
            {location && (
              <div className="p-3 rounded-lg bg-secondary/50 text-sm">
                <p><strong>Current Location:</strong> {location.name}</p>
                {location.city && <p><strong>City:</strong> {location.city}</p>}
                {location.state && <p><strong>State:</strong> {location.state}</p>}
                {location.country && <p><strong>Country:</strong> {location.country}</p>}
                {location.lat && location.lon && (
                  <p><strong>Coordinates:</strong> {location.lat.toFixed(4)}, {location.lon.toFixed(4)}</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Current Crop Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sprout className="w-5 h-5 text-primary" /> Current Crop
            </CardTitle>
          </CardHeader>
          <CardContent>
            {currentCrop ? (
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Leaf className="w-8 h-8 text-primary" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-base font-semibold">{currentCrop.cropName}</p>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        currentCrop.isCompleted
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {currentCrop.isCompleted ? "Completed" : "Active"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Stage: <span className="capitalize">{currentCrop.currentStage}</span> •{" "}
                    {currentCrop.fieldSize} acres
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Started on {new Date(currentCrop.startDate).toLocaleDateString()}
                  </p>
                  {typeof currentCrop.profit === "number" && (
                    <p className="text-xs font-medium">
                      Profit/Loss:{" "}
                      <span
                        className={
                          currentCrop.profit > 0
                            ? "text-emerald-600"
                            : currentCrop.profit < 0
                            ? "text-red-600"
                            : "text-slate-600"
                        }
                      >
                        {currentCrop.profit >= 0 ? "+" : "-"}₹
                        {Math.abs(currentCrop.profit || 0).toLocaleString()}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">
                No active crop. Start tracking a crop from the Current Crop page.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
