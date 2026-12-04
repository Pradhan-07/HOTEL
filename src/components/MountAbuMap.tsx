"use client";

import React, { useEffect, useRef } from "react";
import { ATTRACTIONS } from "@/lib/hotel-data";

export function MountAbuMap() {
  const mapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;
    let mapInstance: import("leaflet").Map | null = null;
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !mapRef.current) return;

      // Inject Leaflet CSS once
      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      mapInstance = L.map(mapRef.current).setView([24.596, 72.716], 13);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
      }).addTo(mapInstance);

      ATTRACTIONS.forEach((loc, idx) => {
        if (!mapInstance) return;
        const marker = L.circleMarker([loc.lat, loc.lng], {
          radius: idx === 0 ? 11 : 8,
          fillColor: idx === 0 ? "#c59b4f" : "#1d3b2b",
          color: "#ffffff",
          weight: 2,
          fillOpacity: 0.95,
        }).addTo(mapInstance);

        marker.bindPopup(
          `<div style="font-family:sans-serif;min-width:170px;">
            <strong style="color:#152d20;">${loc.name}</strong><br/>
            <span style="font-size:12px;color:#555;">${loc.distance} • ${loc.driveTime}</span><br/>
            <p style="font-size:12px;margin:4px 0 0;">${loc.description}</p>
          </div>`
        );
        if (idx === 0) marker.openPopup();
      });
    })();

    return () => {
      cancelled = true;
      if (mapInstance) mapInstance.remove();
    };
  }, []);

  return (
    <div
      ref={mapRef}
      className="w-full h-[380px] sm:h-[440px] rounded-2xl overflow-hidden border border-forest-900/15 shadow-md z-10 relative"
    />
  );
}
