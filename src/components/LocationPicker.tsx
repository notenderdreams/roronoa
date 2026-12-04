"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { LatLng } from "./LocationMap";

const LocationMap = dynamic(() => import("./LocationMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full animate-pulse bg-muted motion-reduce:animate-none" />
  ),
});

// Approximate campus centre, used when the device position is unavailable. Check it on the map.
const CAMPUS_CENTER: LatLng = { lat: 23.9487, lng: 90.3795 };

type Status = "locating" | "located" | "unavailable";

const STATUS_TEXT: Record<Status, string> = {
  locating: "Finding your position.",
  located: "Showing your position. Move the map until the marker sits on the spot.",
  unavailable:
    "Your position is not available, so the campus is shown. Move the map until the marker sits on the spot.",
};

const round6 = (n: number) => Math.round(n * 1e6) / 1e6;

export function LocationPicker({
  value,
  onChange,
  invalid,
}: {
  value: LatLng | null;
  onChange: (v: LatLng) => void;
  invalid?: boolean;
}) {
  const [center, setCenter] = useState<LatLng>(CAMPUS_CENTER);
  const [flyTo, setFlyTo] = useState<LatLng | null>(null);
  const [status, setStatus] = useState<Status>("locating");

  const requestPosition = useCallback(() => {
    if (!("geolocation" in navigator)) {
      queueMicrotask(() => setStatus("unavailable"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setFlyTo({ lat: p.coords.latitude, lng: p.coords.longitude });
        setStatus("located");
      },
      () => setStatus("unavailable"),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  }, []);

  useEffect(() => {
    requestPosition();
  }, [requestPosition]);

  const confirmed =
    value !== null &&
    Math.abs(value.lat - center.lat) < 1e-6 &&
    Math.abs(value.lng - center.lng) < 1e-6;

  return (
    <div className="space-y-3">
      <div
        role="group"
        aria-label="Map for choosing the location"
        className={`relative isolate h-72 overflow-hidden rounded-md border sm:h-80 ${
          invalid ? "border-destructive" : "border-border"
        }`}
      >
        <LocationMap initial={CAMPUS_CENTER} flyTo={flyTo} onMove={setCenter} />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[500] grid place-items-center"
        >
          <span className="size-4 rounded-full border-2 border-white bg-destructive shadow-[0_0_0_2px_var(--color-destructive)]" />
        </div>
      </div>

      <p aria-live="polite" className="text-sm text-muted-foreground">
        {STATUS_TEXT[status]}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          onClick={() => onChange({ lat: round6(center.lat), lng: round6(center.lng) })}
          disabled={confirmed}
        >
          {confirmed ? "Location selected" : value ? "Update location" : "Use this location"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setStatus("locating");
            requestPosition();
          }}
        >
          Use my position
        </Button>
        <span className="ml-auto font-mono text-xs tabular-nums text-muted-foreground">
          {value ? `${value.lat.toFixed(5)}, ${value.lng.toFixed(5)}` : "No location selected"}
        </span>
      </div>
    </div>
  );
}
