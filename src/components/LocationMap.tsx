"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";

export type LatLng = { lat: number; lng: number };

function Bridge({ flyTo, onMove }: { flyTo: LatLng | null; onMove: (c: LatLng) => void }) {
  const map = useMap();
  useMapEvents({
    moveend() {
      const c = map.getCenter();
      onMove({ lat: c.lat, lng: c.lng });
    },
  });
  useEffect(() => {
    if (flyTo) map.setView([flyTo.lat, flyTo.lng], Math.max(map.getZoom(), 17), { animate: false });
  }, [flyTo, map]);
  return null;
}

/** Browser-only (see LocationPicker). The selected point is always the map centre. */
export default function LocationMap({
  initial,
  flyTo,
  onMove,
}: {
  initial: LatLng;
  flyTo: LatLng | null;
  onMove: (c: LatLng) => void;
}) {
  return (
    <MapContainer
      center={[initial.lat, initial.lng]}
      zoom={17}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <Bridge flyTo={flyTo} onMove={onMove} />
    </MapContainer>
  );
}
