"use client";

import {
  ALERT_COLUMNS,
  type Alert,
  type AlertsMap,
} from "@/lib/alerts";
import { AlertCard } from "./alert-card";

/**
 * Minimal list view — groups alerts under column headers and lays cards out in
 * a single vertical column. No drag here; clicking still selects.
 */
export function AlertsListView({
  alerts,
  onSelectAlert,
  selectedAlertId,
}: {
  alerts: AlertsMap;
  onSelectAlert: (id: string) => void;
  selectedAlertId: string | null;
}) {
  const flat: { col: string; alert: Alert }[] = ALERT_COLUMNS.flatMap((col) =>
    alerts[col.id].map((alert) => ({ col: col.label, alert })),
  );

  return (
    <div className="mx-8 mb-8 flex flex-col gap-2 overflow-y-auto pb-4">
      {flat.map(({ col, alert }) => (
        <div
          key={`${col}-${alert.id}`}
          className="flex items-center gap-3 rounded-xl glass-surface px-4 py-3"
        >
          <span className="w-28 shrink-0 text-[11px] font-semibold tracking-wide text-text-faint uppercase">
            {col}
          </span>
          <div className="min-w-0 flex-1">
            <AlertCard
              alert={alert}
              columnId={col}
              draggable={false}
              layoutIdPrefix="list-"
              selected={selectedAlertId === alert.id}
              onDrop={() => {}}
              onSelect={onSelectAlert}
            />
          </div>
          <span className="w-24 shrink-0 text-right font-mono text-[11px] text-text-faint">
            {alert.date}
          </span>
        </div>
      ))}
    </div>
  );
}