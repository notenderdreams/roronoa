"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";

export type LatLng = { lat: number; lng: number };

/**
 * Browser-only map. Leaflet is loaded in an effect so the component itself is
 * safe to prerender: Next 16 keeps client components alive with React Activity,
 * and react-leaflet's single Map instance breaks when that tree reappears.
 */
export default function LocationMap({
  initial,
  flyTo,
  onMove,
}: {
  initial: LatLng;
  flyTo: LatLng | null;
  onMove: (c: LatLng) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const onMoveRef = useRef(onMove);
  const flyToRef = useRef(flyTo);

  useEffect(() => {
    onMoveRef.current = onMove;
  }, [onMove]);

  useEffect(() => {
    flyToRef.current = flyTo;
    const map = mapRef.current;
    if (flyTo && map) {
      map.setView([flyTo.lat, flyTo.lng], Math.max(map.getZoom(), 17), { animate: false });
    }
  }, [flyTo]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let map: LeafletMap | undefined;
    let handleMove: (() => void) | undefined;

    void (async () => {
      const L = await import("leaflet");
      if (cancelled) return;

      map = L.map(container, {
        center: [initial.lat, initial.lng],
        zoom: 17,
        scrollWheelZoom: false,
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      handleMove = () => {
        const c = map!.getCenter();
        onMoveRef.current({ lat: c.lat, lng: c.lng });
      };
      map.on("moveend", handleMove);

      if (flyToRef.current) {
        map.setView([flyToRef.current.lat, flyToRef.current.lng], Math.max(map.getZoom(), 17), {
          animate: false,
        });
      }

      mapRef.current = map;
    })();

    return () => {
      cancelled = true;
      if (map && handleMove) map.off("moveend", handleMove);
      map?.remove();
      mapRef.current = null;
    };
  }, [initial.lat, initial.lng]);

  return (
    <div className="h-full w-full bg-[#f4f1ea]">
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
