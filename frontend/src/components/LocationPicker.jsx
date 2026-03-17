import { useState, useEffect } from "react";
import { MapPin, Navigation, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const LocationPicker = ({ value, onChange, className = "" }) => {
  const [location, setLocation] = useState(() => {
    try {
      return value || { name: "", city: "", state: "", country: "", lat: null, lon: null };
    } catch {
      return { name: "", city: "", state: "", country: "", lat: null, lon: null };
    }
  });
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      if (value) {
        setLocation(value);
      }
    } catch (e) {
      console.error("LocationPicker value update error:", e);
    }
  }, [value]);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    setIsGettingLocation(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          let city = "";
          let state = "";
          let country = "";
          let name = "";

          // Try reverse geocoding - multiple providers for better reliability
          try {
            const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY || "";
            if (apiKey) {
              const response = await fetch(
                `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${apiKey}`
              );
              
              if (response.ok) {
                const data = await response.json();
                if (data && data.length > 0) {
                  const place = data[0];
                  city = place.name || "";
                  state = place.state || "";
                  country = place.country || "";
                  name = `${city}${state ? `, ${state}` : ""}${country ? `, ${country}` : ""}`;
                }
              }
            }
            
            // Fallback to Nominatim (OpenStreetMap) if OpenWeatherMap fails
            if (!name) {
              const nominatimResponse = await fetch(
                `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`
              );
              
              if (nominatimResponse.ok) {
                const data = await nominatimResponse.json();
                if (data && data.address) {
                  const addr = data.address;
                  city = addr.village || addr.town || addr.city || addr.county || "";
                  state = addr.state || addr.region || "";
                  country = addr.country || "";
                  name = `${city}${state ? `, ${state}` : ""}${country ? `, ${country}` : ""}`;
                }
              }
            }
          } catch (e) {
            console.log("Reverse geocoding failed, trying alternative");
          }

          // Final fallback: use coordinates formatted as location
          if (!name || name.trim() === "") {
            name = `Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;
          }

          const newLocation = {
            name,
            city,
            state,
            country,
            lat: latitude,
            lon: longitude,
          };

          setLocation(newLocation);
          if (onChange && typeof onChange === "function") {
            onChange(newLocation);
          }
        } catch (e) {
          // Fallback: use formatted coordinates as location name
          const newLocation = {
            name: `Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
            city: "",
            state: "",
            country: "",
            lat: latitude,
            lon: longitude,
          };
          setLocation(newLocation);
          if (onChange && typeof onChange === "function") {
            onChange(newLocation);
          }
        }

        setIsGettingLocation(false);
      },
      (err) => {
        setError("Failed to get location. Please enter manually.");
        setIsGettingLocation(false);
      }
    );
  };

  const handleManualChange = (field, val) => {
    try {
      const updated = { ...location, [field]: val };
      setLocation(updated);
      if (onChange && typeof onChange === "function") {
        onChange(updated);
      }
    } catch (e) {
      console.error("LocationPicker manual change error:", e);
    }
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <Label>Location</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={getCurrentLocation}
          disabled={isGettingLocation}
          className="w-full sm:w-auto sm:ml-auto"
        >
          {isGettingLocation ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Getting...
            </>
          ) : (
            <>
              <Navigation className="w-4 h-4 mr-2" />
              Use Current Location
            </>
          )}
        </Button>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Enter location (e.g., Coimbatore, Tamil Nadu)"
          className="pl-10"
          value={location.name}
          onChange={(e) => handleManualChange("name", e.target.value)}
          onBlur={() => {
            try {
              // Try to parse location string
              if (location.name && !location.lat) {
                // Could add geocoding here if needed
                if (onChange && typeof onChange === "function") {
                  onChange(location);
                }
              }
            } catch (e) {
              console.error("LocationPicker onBlur error:", e);
            }
          }}
        />
      </div>

      {(location.lat && location.lon) && location.name && !location.name.includes("Location (") && (
        <p className="text-xs text-muted-foreground">
          Coordinates: {location.lat.toFixed(4)}, {location.lon.toFixed(4)}
        </p>
      )}
    </div>
  );
};

export default LocationPicker;
