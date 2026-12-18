"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  clearPreferences,
  emptyPreferences,
  isEmptyPreferences,
  loadPreferences,
  savePreferences,
  selectDay,
  selectPeriod,
  toggleChecked,
  type PlannerPreferences,
  type PreferenceStorage,
} from "../lib/planner";
import { PLAN_ANCHOR, SERVICE_PARAM, parseServiceParam, withServiceParam } from "../lib/plan-link";
import { VisitPlannerView } from "./visit-planner-view";

function getStorage(): PreferenceStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function VisitPlanner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [preferences, setPreferences] = useState<PlannerPreferences>(emptyPreferences);
  const [loaded, setLoaded] = useState(false);

  const parsed = parseServiceParam(searchParams.get(SERVICE_PARAM));
  const service = parsed.status === "valid" ? parsed.service : undefined;

  useEffect(() => {
    setPreferences(loadPreferences(getStorage()));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const storage = getStorage();
    if (isEmptyPreferences(preferences)) {
      clearPreferences(storage);
    } else {
      savePreferences(storage, preferences);
    }
  }, [loaded, preferences]);

  function replaceService(serviceId: string | null) {
    const query = withServiceParam(searchParams, serviceId);
    router.replace(`${pathname}${query ? `?${query}` : ""}#${PLAN_ANCHOR}`, { scroll: false });
  }

  return (
    <VisitPlannerView
      service={service}
      invalidService={parsed.status === "invalid"}
      preferences={preferences}
      onServiceChange={(serviceId) => replaceService(serviceId === "" ? null : serviceId)}
      onDayChange={(dayId) => setPreferences((current) => selectDay(current, dayId))}
      onPeriodChange={(periodId) => setPreferences((current) => selectPeriod(current, periodId))}
      onToggleChecked={(index) => setPreferences((current) => toggleChecked(current, index))}
      onReset={() => {
        clearPreferences(getStorage());
        setPreferences(emptyPreferences);
        replaceService(null);
      }}
    />
  );
}
