import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { apiGet } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { CalendarDays } from "lucide-react";

function isoDateOnly(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.toISOString().slice(0, 10);
}

const cropStageDurationsByName = {
  Rice: { seeding: [4, 6], germination: [10, 14], vegetative: [20, 30], flowering: [25, 35], harvest: [30, 45] },
  Wheat: { seeding: [4, 6], germination: [7, 10], vegetative: [25, 35], flowering: [20, 28], harvest: [30, 40] },
  Corn: { seeding: [4, 6], germination: [7, 10], vegetative: [25, 35], flowering: [18, 25], harvest: [30, 45] },
  Cotton: { seeding: [4, 7], germination: [7, 12], vegetative: [30, 45], flowering: [25, 35], harvest: [40, 60] },
  Sugarcane: { seeding: [5, 8], germination: [10, 16], vegetative: [45, 75], flowering: [0, 0], harvest: [150, 240] },
};

const defaultStageDurations = { seeding: [4, 6], germination: [7, 10], vegetative: [20, 30], flowering: [25, 35], harvest: [30, 45] };

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function dateRangeInclusive(startDate, endDate) {
  const out = [];
  const s = new Date(startDate);
  const e = new Date(endDate);
  s.setHours(0, 0, 0, 0);
  e.setHours(0, 0, 0, 0);
  for (let cur = new Date(s); cur <= e; cur.setDate(cur.getDate() + 1)) {
    out.push(new Date(cur));
  }
  return out;
}

const FarmCalendar = ({ className = "" }) => {
  const { toast } = useToast();
  const [selectedDay, setSelectedDay] = useState(() => new Date());
  const [currentCrop, setCurrentCrop] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const cropData = await apiGet("/api/current-crop");
      setCurrentCrop(cropData.currentCrop || null);
    } catch (e) {
      toast({ title: "Failed to load calendar", description: e?.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedKey = isoDateOnly(selectedDay);
  const lifecycle = useMemo(() => {
    if (!currentCrop?.startDate || !currentCrop?.cropName) return null;
    const start = new Date(currentCrop.startDate);
    start.setHours(0, 0, 0, 0);
    const dur = cropStageDurationsByName[currentCrop.cropName] || defaultStageDurations;

    const windows = [
      {
        key: "cropStart",
        label: "Cultivation started",
        kind: "start",
        minOffset: 0,
        maxOffset: 0,
      },
      {
        key: "germination",
        label: `Expected date for Germination of ${currentCrop.cropName}`,
        kind: "window",
        minOffset: dur.seeding[0],
        maxOffset: dur.seeding[1],
      },
      {
        key: "vegetative",
        label: `Expected date for Vegetative period of ${currentCrop.cropName}`,
        kind: "window",
        minOffset: dur.seeding[0] + dur.germination[0],
        maxOffset: dur.seeding[1] + dur.germination[1],
      },
      {
        key: "flowering",
        label: `Expected date for Flowering stage of ${currentCrop.cropName}`,
        kind: "window",
        minOffset: dur.seeding[0] + dur.germination[0] + dur.vegetative[0],
        maxOffset: dur.seeding[1] + dur.germination[1] + dur.vegetative[1],
      },
      {
        key: "harvest",
        label: `Expected date for Harvest window of ${currentCrop.cropName}`,
        kind: "window",
        minOffset: dur.seeding[0] + dur.germination[0] + dur.vegetative[0] + dur.flowering[0],
        maxOffset: dur.seeding[1] + dur.germination[1] + dur.vegetative[1] + dur.flowering[1],
      },
    ];

    const tooltipByDay = new Map();
    const modifierDates = {
      cropStart: [start],
      germinationWindow: [],
      vegetativeWindow: [],
      floweringWindow: [],
      harvestWindow: [],
    };

    for (const w of windows) {
      if (w.kind === "start") {
        const k = isoDateOnly(start);
        tooltipByDay.set(k, `${currentCrop.cropName}: Cultivation start`);
      } else {
        const a = addDays(start, w.minOffset);
        const b = addDays(start, w.maxOffset);
        const rangeDates = dateRangeInclusive(a, b);
        const key =
          w.key === "germination"
            ? "germinationWindow"
            : w.key === "vegetative"
              ? "vegetativeWindow"
              : w.key === "flowering"
                ? "floweringWindow"
                : "harvestWindow";
        modifierDates[key] = rangeDates;
        for (const d of rangeDates) {
          const k = isoDateOnly(d);
          const current = tooltipByDay.get(k) ? `${tooltipByDay.get(k)}\n` : "";
          tooltipByDay.set(k, `${current}${w.label} (${a.toLocaleDateString()} - ${b.toLocaleDateString()})`);
        }
      }
    }

    return { tooltipByDay, modifierDates, start };
  }, [currentCrop?.startDate, currentCrop?.cropName]);

  const modifiers = useMemo(() => {
    if (!lifecycle) return {};
    return {
      cropStart: lifecycle.modifierDates.cropStart,
      germinationWindow: lifecycle.modifierDates.germinationWindow,
      vegetativeWindow: lifecycle.modifierDates.vegetativeWindow,
      floweringWindow: lifecycle.modifierDates.floweringWindow,
      harvestWindow: lifecycle.modifierDates.harvestWindow,
    };
  }, [lifecycle]);

  return (
    <div className={className}>
      <Card className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-700 text-emerald-50 border-none shadow-green mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm sm:text-base">
              <CalendarDays className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
              Farm Calendar
            </span>
            <span className="text-base sm:text-sm text-emerald-100/80">
              {selectedDay.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 items-start">
          <div className="rounded-xl bg-emerald-950/40 border border-emerald-600/60 p-4 sm:p-5">
            <Calendar
              mode="single"
              selected={selectedDay}
              onSelect={(d) => d && setSelectedDay(d)}
              modifiers={modifiers}
              modifiersClassNames={{
                cropStart:
                  "rounded-xl bg-amber-400/95 [&>button]:text-emerald-950 [&>button]:font-extrabold [&>button]:shadow-sm",
                germinationWindow:
                  "rounded-xl bg-amber-100/80 [&>button]:text-emerald-950 [&>button]:font-semibold",
                vegetativeWindow:
                  "rounded-xl bg-emerald-100/85 [&>button]:text-emerald-950 [&>button]:font-semibold",
                floweringWindow:
                  "rounded-xl bg-lime-100/85 [&>button]:text-emerald-950 [&>button]:font-semibold",
                harvestWindow:
                  "rounded-xl bg-yellow-100/85 [&>button]:text-emerald-950 [&>button]:font-semibold",
              }}
              components={{
                DayContent: ({ date }) => {
                  const k = isoDateOnly(date);
                  const tip = lifecycle?.tooltipByDay?.get(k);
                  return (
                    <span title={tip || ""} className="inline-flex w-full items-center justify-center">
                      {date.getDate()}
                    </span>
                  );
                },
              }}
              className="rounded-xl bg-transparent text-emerald-50 p-1 sm:p-1"
              classNames={{
                months: "flex flex-col",
                month: "space-y-6",
                caption: "flex justify-center items-center relative mb-2",
                caption_label: "text-base sm:text-lg font-extrabold tracking-tight text-emerald-50",
                nav: "flex items-center gap-4",
                nav_button:
                  "h-9 w-9 rounded-full bg-emerald-950/40 border border-emerald-600/60 hover:bg-emerald-950/60 text-emerald-50 flex items-center justify-center transition-colors",
                nav_button_previous: "absolute left-1",
                nav_button_next: "absolute right-1",
                table: "w-full border-collapse",
                head_row: "grid grid-cols-7 gap-2 px-1",
                head_cell:
                  "text-center text-[11px] sm:text-xs font-semibold text-emerald-100/80 tracking-wide",
                row: "grid grid-cols-7 gap-2 px-1 mt-2",
                cell:
                  "h-10 w-10 sm:h-11 sm:w-11 p-0 text-center relative [&>button]:h-10 [&>button]:w-10 sm:[&>button]:h-11 sm:[&>button]:w-11 [&>button]:rounded-xl [&>button]:transition-all [&>button]:hover:bg-emerald-950/30 [&>button]:focus-visible:ring-2 [&>button]:focus-visible:ring-amber-300 [&>button]:focus-visible:ring-offset-2 [&>button]:focus-visible:ring-offset-emerald-950/40",
                day: "text-sm sm:text-base font-medium text-emerald-50",
                day_today:
                  "[&>button]:bg-emerald-950/45 [&>button]:border [&>button]:border-emerald-500/50 [&>button]:font-bold",
                day_outside:
                  "opacity-40 [&>button]:text-emerald-100/60 [&>button]:hover:bg-transparent",
                day_disabled: "opacity-40",
                day_selected:
                  "rounded-xl bg-emerald-50/95 [&>button]:text-emerald-950 [&>button]:font-bold",
              }}
            />
          </div>
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-wide text-emerald-100/80">
              {new Date(selectedKey).toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </p>
          <Card className="bg-emerald-50 text-emerald-950 border-emerald-100 shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm sm:text-base">
                Crop lifecycle
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-sm text-muted-foreground">Loading...</p>
              ) : !lifecycle ? (
                <p className="text-sm text-muted-foreground">Start a crop in “Current Crop” to see lifecycle dates here.</p>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-xl border bg-white p-4">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-emerald-700" />
                      <p className="font-semibold">
                        {currentCrop?.cropName} • Started {new Date(currentCrop.startDate).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Hover highlighted dates on the calendar to see stage expectations.
                    </p>
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                      <div className="rounded-lg border p-3">
                        <p className="text-xs text-muted-foreground">Start</p>
                        <p className="font-semibold">
                          {new Date(currentCrop.startDate).toLocaleDateString()} • Cultivation start
                        </p>
                      </div>
                      <div className="rounded-lg border p-3">
                        <p className="text-xs text-muted-foreground">Germination</p>
                        <p className="font-semibold">
                          {addDays(new Date(currentCrop.startDate), (cropStageDurationsByName[currentCrop.cropName] || defaultStageDurations).seeding[0]).toLocaleDateString()}
                          {" - "}
                          {addDays(new Date(currentCrop.startDate), (cropStageDurationsByName[currentCrop.cropName] || defaultStageDurations).seeding[1]).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="rounded-lg border p-3">
                        <p className="text-xs text-muted-foreground">Vegetative</p>
                        <p className="font-semibold">
                          {addDays(new Date(currentCrop.startDate), (cropStageDurationsByName[currentCrop.cropName] || defaultStageDurations).seeding[0] + (cropStageDurationsByName[currentCrop.cropName] || defaultStageDurations).germination[0]).toLocaleDateString()}
                          {" - "}
                          {addDays(new Date(currentCrop.startDate), (cropStageDurationsByName[currentCrop.cropName] || defaultStageDurations).seeding[1] + (cropStageDurationsByName[currentCrop.cropName] || defaultStageDurations).germination[1]).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="rounded-lg border p-3">
                        <p className="text-xs text-muted-foreground">Flowering</p>
                        <p className="font-semibold">
                          {addDays(new Date(currentCrop.startDate), (cropStageDurationsByName[currentCrop.cropName] || defaultStageDurations).seeding[0] + (cropStageDurationsByName[currentCrop.cropName] || defaultStageDurations).germination[0] + (cropStageDurationsByName[currentCrop.cropName] || defaultStageDurations).vegetative[0]).toLocaleDateString()}
                          {" - "}
                          {addDays(new Date(currentCrop.startDate), (cropStageDurationsByName[currentCrop.cropName] || defaultStageDurations).seeding[1] + (cropStageDurationsByName[currentCrop.cropName] || defaultStageDurations).germination[1] + (cropStageDurationsByName[currentCrop.cropName] || defaultStageDurations).vegetative[1]).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FarmCalendar;

