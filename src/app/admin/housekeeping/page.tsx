"use client";

import React, { useEffect, useState } from "react";
import { useApp } from "@/components/Providers";

interface UnitItem {
  id: string;
  unitNumber: string;
  floor: string;
  housekeepingStatus: string;
  assignedTo: string | null;
  roomType: { name: string };
}

export default function AdminHousekeepingPage() {
  const { showToast } = useApp();
  const [units, setUnits] = useState<UnitItem[]>([]);

  const load = () => {
    fetch("/api/admin/housekeeping")
      .then((r) => r.json())
      .then((d) => {
        if (d.units) setUnits(d.units);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const updateUnit = async (id: string, data: Partial<UnitItem>) => {
    const res = await fetch("/api/admin/housekeeping", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...data }),
    });
    if (res.ok) {
      showToast("Housekeeping status updated");
      load();
    }
  };

  const badgeClass = (st: string) => {
    if (st === "CLEAN" || st === "INSPECTED") return "bg-emerald-100 text-emerald-800";
    if (st === "DIRTY") return "bg-amber-100 text-amber-800";
    return "bg-red-100 text-red-800";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-900">
          Housekeeping &amp; Room Status
        </h1>
        <p className="text-xs text-charcoal/70">
          Track live cleanliness &amp; staff assignments across all 14 units.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {units.map((u) => (
          <div
            key={u.id}
            className="bg-white p-5 rounded-2xl border border-forest-900/10 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-serif text-lg font-bold text-forest-900">{u.unitNumber}</p>
                <p className="text-xs text-charcoal/70">{u.roomType.name}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${badgeClass(u.housekeepingStatus)}`}>
                {u.housekeepingStatus}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <select
                value={u.housekeepingStatus}
                onChange={(e) => updateUnit(u.id, { housekeepingStatus: e.target.value })}
                className="px-2.5 py-2 rounded-xl border border-forest-900/15 bg-white font-semibold"
              >
                <option value="CLEAN">CLEAN</option>
                <option value="INSPECTED">INSPECTED</option>
                <option value="DIRTY">DIRTY</option>
                <option value="OUT_OF_ORDER">OUT OF ORDER</option>
              </select>

              <select
                value={u.assignedTo || ""}
                onChange={(e) => updateUnit(u.id, { assignedTo: e.target.value })}
                className="px-2.5 py-2 rounded-xl border border-forest-900/15 bg-white"
              >
                <option value="Ramesh K.">Ramesh K.</option>
                <option value="Sita Devi">Sita Devi</option>
                <option value="Mahesh B.">Mahesh B.</option>
                <option value="Kavita S.">Kavita S.</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
