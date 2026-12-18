import { services, type Service } from "../lib/catalog";
import { buildSummary, getProgress, type PlannerPreferences } from "../lib/planner";
import {
  formatPeriodWindow,
  getAvailablePeriods,
  isDayOpen,
  periods,
  preparationItems,
  weeklyHours,
  type DayId,
  type PeriodId,
} from "../lib/visit";
import styles from "./visit.module.css";

export type VisitPlannerViewProps = {
  service: Service | undefined;
  invalidService: boolean;
  preferences: PlannerPreferences;
  onServiceChange: (serviceId: string) => void;
  onDayChange: (dayId: DayId) => void;
  onPeriodChange: (periodId: PeriodId) => void;
  onToggleChecked: (index: number) => void;
  onReset: () => void;
};

export function VisitPlannerView({
  service,
  invalidService,
  preferences,
  onServiceChange,
  onDayChange,
  onPeriodChange,
  onToggleChecked,
  onReset,
}: VisitPlannerViewProps) {
  const progress = getProgress(preferences);
  const summary = buildSummary(service, preferences);
  const availablePeriods = preferences.day ? getAvailablePeriods(preferences.day) : [];

  return (
    <div className={styles.planner}>
      <div className={styles.block}>
        <label htmlFor="visit-service" className={styles.label}>Service</label>
        <select
          id="visit-service"
          className={styles.select}
          value={service?.id ?? ""}
          onChange={(event) => onServiceChange(event.target.value)}
          aria-describedby={invalidService ? "visit-service-notice" : undefined}
        >
          <option value="">Choose a service</option>
          {services.map((item) => (
            <option key={item.id} value={item.id}>{item.title}</option>
          ))}
        </select>
        {invalidService ? (
          <p id="visit-service-notice" className={styles.notice} role="status">
            We could not find that service. Choose one from the list to continue.
          </p>
        ) : null}
        {service ? (
          <div className={styles.details}>
            <p className={styles.category}>{service.category}</p>
            <h3>{service.title}</h3>
            <p>{service.summary}</p>
            <span className={styles.duration}>{service.minutes} min</span>
          </div>
        ) : (
          <p className={styles.hint}>Choose a service to see its details.</p>
        )}
      </div>

      <div className={styles.choices}>
        <fieldset className={styles.fieldset}>
          <legend>Preferred day</legend>
          <div className={styles.options}>
            {weeklyHours.map((day) => {
              const open = isDayOpen(day.id);
              return (
                <label key={day.id} className={styles.option}>
                  <input
                    type="radio"
                    name="visit-day"
                    value={day.id}
                    checked={preferences.day === day.id}
                    disabled={!open}
                    onChange={() => onDayChange(day.id)}
                  />
                  <span>{day.label}</span>
                  {open ? null : <span className={styles.optionNote}>Closed</span>}
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend>Preferred time</legend>
          {preferences.day ? null : <p className={styles.hint}>Choose a day to see time windows.</p>}
          <div className={styles.options}>
            {periods.map((period) => {
              const available = availablePeriods.some((item) => item.id === period.id);
              const window = preferences.day ? formatPeriodWindow(preferences.day, period.id) : null;
              return (
                <label key={period.id} className={styles.option}>
                  <input
                    type="radio"
                    name="visit-period"
                    value={period.id}
                    checked={preferences.period === period.id}
                    disabled={!available}
                    onChange={() => onPeriodChange(period.id)}
                  />
                  <span>{period.label}</span>
                  {preferences.day ? (
                    <span className={styles.optionNote}>{window ?? "Not available"}</span>
                  ) : null}
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className={styles.block}>
        <h3 className={styles.subheading}>Prepare for your visit</h3>
        <ul className={styles.checklist}>
          {preparationItems.map((item, index) => (
            <li key={item}>
              <label className={styles.option}>
                <input
                  type="checkbox"
                  checked={preferences.checked.includes(index)}
                  onChange={() => onToggleChecked(index)}
                />
                <span>{item}</span>
              </label>
            </li>
          ))}
        </ul>
        <div className={styles.progressRow}>
          <progress
            className={styles.progress}
            value={progress.done}
            max={progress.total}
            aria-label="Preparation progress"
          />
          <span>{progress.done} of {progress.total} ready</span>
        </div>
      </div>

      <div className={styles.summary} aria-live="polite">
        <h3 className={styles.subheading}>Visit summary</h3>
        <dl>
          <div><dt>Service</dt><dd>{summary.service}</dd></div>
          <div><dt>Preferred day</dt><dd>{summary.day}</dd></div>
          <div><dt>Time period</dt><dd>{summary.period}</dd></div>
          <div><dt>Preparation</dt><dd>{summary.preparation}</dd></div>
        </dl>
      </div>

      <div className={styles.footer}>
        <button type="button" className="button button-secondary" onClick={onReset}>
          Reset plan
        </button>
        <p className={styles.disclaimer}>
          This is a planning tool only. It is not a confirmed appointment.
        </p>
        <p className={styles.disclaimer}>
          Sample studio only. No appointments are collected or confirmed.
        </p>
      </div>
    </div>
  );
}
