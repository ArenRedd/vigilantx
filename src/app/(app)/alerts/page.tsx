"use client";

import { useCallback, useRef, useState } from "react";
import { PageHeader } from "@/components/app/page-header";
import { AlertsToolbar, type ViewMode } from "@/components/alerts/alerts-toolbar";
import { KanbanBoard } from "@/components/alerts/kanban-board";
import { AlertsListView } from "@/components/alerts/alerts-list-view";
import { AlertDetailPanel } from "@/components/alerts/alert-detail-panel";
import { useToast } from "@/components/ui/toast";
import { useDelayedReady } from "@/hooks/use-delayed-ready";
import { setFocusedAlertId } from "@/lib/alert-focus-store";
import {
  ALERT_COLUMNS,
  SEED_ALERTS,
  type AlertsMap,
  type ColumnId,
  type ScoreState,
} from "@/lib/alerts";

export default function AlertsPage() {
  const [view, setView] = useState<ViewMode>("board");
  const [alerts, setAlerts] = useState<AlertsMap>(SEED_ALERTS);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [panelPending, setPanelPending] = useState(false);
  const [scores, setScores] = useState<Record<string, ScoreState>>({});
  const ready = useDelayedReady(700);
  const { toast } = useToast();
  const pendingTimer = useRef<number | null>(null);
  const selectedIdRef = useRef<string | null>(null);

  /** Resolve an alert object from the board map by id. */
  const findAlert = useCallback((alertsMap: AlertsMap, id: string) => {
    for (const col of ALERT_COLUMNS) {
      const alert = alertsMap[col.id].find((a) => a.id === id);
      if (alert) return alert;
    }
    return null;
  }, []);

  /** Live Zyron AI score: POST to the server-side bridge, never call OmniRoute
   *  directly from the client. Degrades to a typed error state. */
  const requestScore = useCallback(
    (id: string) => {
      const alert = findAlert(alerts, id);
      if (!alert) return;
      setScores((prev) => ({ ...prev, [id]: { status: "scoring" } }));
      void fetch("/api/zyron/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: alert.id,
          asset: alert.asset,
          technique: alert.technique,
          source: alert.source,
          eventFrequency: alert.eventFrequency,
          assetCriticality: alert.assetCriticality,
        }),
      })
        .then(async (res) => {
          if (!res.ok) throw new Error("Scoring unavailable");
          const data = (await res.json()) as { riskScore: number; rationale: string };
          setScores((prev) => ({
            ...prev,
            [id]: { status: "done", riskScore: data.riskScore, rationale: data.rationale },
          }));
          setAlerts((prev) => {
            const card = findAlert(prev, id);
            if (!card || card.risk === data.riskScore) return prev;
            for (const col of ALERT_COLUMNS) {
              const idx = prev[col.id].findIndex((a) => a.id === id);
              if (idx >= 0) {
                const next = { ...prev };
                const nextCol = [...next[col.id]];
                nextCol[idx] = { ...card, risk: data.riskScore };
                next[col.id] = nextCol;
                return next;
              }
            }
            return prev;
          });
        })
        .catch(() => {
          setScores((prev) => ({ ...prev, [id]: { status: "error" } }));
        });
    },
    [alerts, findAlert],
  );

  /** Shared move handler used by board drags and the panel's status dropdown. */
  const moveCard = useCallback(
    (cardId: string, fromCol: ColumnId, toCol: ColumnId) => {
      setAlerts((prev) => {
        if (toCol === fromCol) return prev;
        const card = prev[fromCol].find((a) => a.id === cardId);
        if (!card) return prev;
        return {
          ...prev,
          [fromCol]: prev[fromCol].filter((a) => a.id !== cardId),
          [toCol]: [...prev[toCol], card],
        };
      });
      // Status changes change risk posture — re-score the visible alert.
      if (cardId === selectedIdRef.current && toCol !== fromCol) {
        requestScore(cardId);
      }
    },
    [requestScore],
  );

  /** Open the detail panel; the first 500ms render in skeleton form. */
  const openAlert = useCallback(
    (id: string) => {
      setSelectedAlertId(id);
      selectedIdRef.current = id;
      setFocusedAlertId(id);
      setPanelPending(true);
      if (pendingTimer.current) window.clearTimeout(pendingTimer.current);
      pendingTimer.current = window.setTimeout(() => setPanelPending(false), 500);
      requestScore(id);
    },
    [requestScore],
  );

  const closeAlert = useCallback(() => {
    setSelectedAlertId(null);
    setFocusedAlertId(null);
  }, []);

  // Resolve the selected alert + its board column so the panel stays in sync
  // when a card is dragged (or its status changed) while the panel is open.
  const selected = (() => {
    if (!selectedAlertId) return null;
    for (const col of ALERT_COLUMNS) {
      const alert = alerts[col.id].find((a) => a.id === selectedAlertId);
      if (alert) return { alert, columnId: col.id };
    }
    return null;
  })();

  const handleExport = useCallback(() => {
    toast({
      title: "Export started",
      description: "Building alerts CSV…",
    });
    window.setTimeout(() => {
      toast({
        title: "Export complete",
        description: "alerts-2026-09-02.csv is ready",
        tone: "success",
      });
    }, 1600);
  }, [toast]);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <PageHeader title="Alert Triage" subtitle="Kanban board — drag cards between stages." />

      <AlertsToolbar view={view} setView={setView} onExport={handleExport} />

      {view === "board" ? (
        <KanbanBoard
          alerts={alerts}
          onMoveCard={moveCard}
          onSelectAlert={openAlert}
          selectedAlertId={selectedAlertId}
          loading={!ready}
        />
      ) : (
        <AlertsListView
          alerts={alerts}
          onSelectAlert={openAlert}
          selectedAlertId={selectedAlertId}
        />
      )}

      <AlertDetailPanel
        alert={selected?.alert ?? null}
        columnId={selected?.columnId ?? null}
        scoreState={selectedAlertId ? scores[selectedAlertId] : undefined}
        onClose={closeAlert}
        onStatusChange={moveCard}
        pending={panelPending}
      />
    </div>
  );
}