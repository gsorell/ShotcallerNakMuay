import React, { useState } from "react";
import { useEntitlement } from "@/features/entitlement";
import { useRecordToggle } from "@/features/session-video";
import { type Difficulty, type EmphasisKey } from "@/types";
import { AnalyticsEvents, trackEvent } from "@/utils/analytics";
import { useWorkoutContext } from "../contexts/WorkoutProvider";
import { DEFAULT_ROUND_STRUCTURE, structureSummary } from "../utils/roundPlan";
import RoundStructureSheet from "./RoundStructureSheet";

interface StickyStartControlsProps {
  onStart: () => void;
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
  selectedEmphases: Record<EmphasisKey, boolean>;
  onClearEmphases: () => void;
}

const ROUND_MIN_STEP = 0.25;
const REST_MIN_STEP = 0.25;

const formatMinutes = (v: number): string => {
  // Show "3" for whole numbers, "0.25"/"1.5" otherwise
  return Number.isInteger(v) ? String(v) : String(v);
};

export const StickyStartControls: React.FC<StickyStartControlsProps> = ({
  onStart,
  difficulty,
  setDifficulty,
  selectedEmphases,
  onClearEmphases,
}) => {
  const { settings } = useWorkoutContext();
  const {
    roundsCount,
    setRoundsCount,
    roundMin,
    setRoundMin,
    restMinutes,
    setRestMinutes,
    roundStructure,
    styleOrder,
    addCalisthenics,
  } = settings;
  const { isPro } = useEntitlement();
  const [showStructure, setShowStructure] = useState(false);
  const record = useRecordToggle();

  const stepRoundMin = (dir: 1 | -1) => {
    const next = Math.min(30, Math.max(0.25, roundMin + dir * ROUND_MIN_STEP));
    setRoundMin(Math.round(next / 0.25) * 0.25);
  };

  const stepRestMinutes = (dir: 1 | -1) => {
    const next = Math.min(10, Math.max(0.25, restMinutes + dir * REST_MIN_STEP));
    setRestMinutes(Math.round(next / 0.25) * 0.25);
  };

  const hasSelections = Object.values(selectedEmphases).some(Boolean);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        padding:
          // Capacitor (Android 15+) writes the nav bar's height into
          // --safe-area-inset-bottom; the WebView's own env() reads 0 there,
          // which put Let's Go under the nav buttons.
          "0.75rem 1rem calc(1.5rem + max(var(--safe-area-inset-bottom, 0px), env(safe-area-inset-bottom, 0px))) 1rem",
        background:
          "linear-gradient(180deg, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.98) 100%)",
        backdropFilter: "blur(24px)",
        borderTop: "1px solid rgba(255,255,255,0.12)",
        boxShadow: "0 -8px 32px rgba(0,0,0,0.3), 0 -2px 8px rgba(0,0,0,0.2)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "0.625rem",
        boxSizing: "border-box",
      }}
    >
      {hasSelections && (
        <button
          onClick={onClearEmphases}
          title="Clear all selected styles"
          aria-label="Clear all selected styles"
          style={{
            position: "absolute",
            top: "0.5rem",
            right: "0.625rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "transparent",
            border: "none",
            color: "rgba(255,255,255,0.55)",
            fontSize: "1.1rem",
            fontWeight: 400,
            cursor: "pointer",
            padding: "0.25rem",
            lineHeight: 1,
            transition: "color 0.15s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "rgba(255,255,255,0.9)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "rgba(255,255,255,0.55)";
          }}
        >
          ×
        </button>
      )}

      {/* Rounds / Length / Rest */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "0.375rem",
          width: "300px",
          maxWidth: "calc(100vw - 32px)",
        }}
      >
        <Stepper
          label="Rounds"
          value={String(roundsCount)}
          onDec={() => setRoundsCount(Math.max(1, roundsCount - 1))}
          onInc={() => setRoundsCount(Math.min(20, roundsCount + 1))}
        />
        <Stepper
          label="Length"
          value={formatMinutes(roundMin)}
          onDec={() => stepRoundMin(-1)}
          onInc={() => stepRoundMin(1)}
        />
        <Stepper
          label="Rest"
          value={formatMinutes(restMinutes)}
          onDec={() => stepRestMinutes(-1)}
          onInc={() => stepRestMinutes(1)}
        />
      </div>

      {/* Difficulty pills */}
      {!selectedEmphases.timer_only && (
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            width: "300px",
            maxWidth: "calc(100vw - 32px)",
            paddingTop: "0.625rem",
            borderTop: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          {(["easy", "medium", "hard"] as Difficulty[]).map((level) => (
            <button
              key={level}
              className={`difficulty-btn ${
                difficulty === level ? "active" : ""
              }`}
              aria-pressed={difficulty === level}
              onClick={() => {
                if (level === difficulty) return;
                setDifficulty(level);
                // Only a person's own pick: Start Here levels and repeated
                // workouts set the difficulty too, but nobody chose it there.
                trackEvent(AnalyticsEvents.DifficultyChange, { difficulty: level, from: difficulty });
              }}
              style={{
                flex: 1,
                fontSize: "0.7rem",
                padding: "0.375rem 0.5rem",
                borderRadius: "1rem",
                opacity: difficulty === level ? 1 : 0.7,
                fontWeight: difficulty === level ? 600 : 500,
              }}
            >
              {level === "easy"
                ? "Novice"
                : level === "medium"
                ? "Amateur"
                : "Pro"}
            </button>
          ))}
        </div>
      )}

      {/* One line, however much is set behind it. A bare timer or freestyle
          round has no rounds to structure, but the voice still lives in the
          same sheet, so the line stays and says what it opens. */}
      {/* Chosen per workout, in the corner opposite the ×. The full-session
          option lives in the Session settings sheet. */}
      {record.supported && (
        <button
          type="button"
          className={`rs-rec ${record.on ? "is-on" : ""}`}
          aria-pressed={record.on}
          aria-label="Record my session"
          title={record.on ? "Recording this session" : "Record my session"}
          disabled={record.asking}
          onClick={() => void record.toggle()}
        >
          <span className="rs-rec-dot" aria-hidden="true" />
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <rect x="2" y="5" width="11" height="10" rx="2" />
            <path d="M13 9l5-3v8l-5-3z" />
          </svg>
        </button>
      )}

      <button
        type="button"
        className="rs-entry"
        onClick={() => {
          trackEvent("round_structure_open", { is_pro: isPro });
          setShowStructure(true);
        }}
      >
        {selectedEmphases.timer_only || selectedEmphases.freestyle ? (
          <strong>Session settings</strong>
        ) : (
          <>
            Session settings:
            <strong>
              {structureSummary(
                isPro ? roundStructure : DEFAULT_ROUND_STRUCTURE,
                styleOrder.length,
                isPro && addCalisthenics
              )}
            </strong>
          </>
        )}
        <span aria-hidden="true">›</span>
      </button>
      {record.denied && !record.on && (
        <p className="rs-rec-note" role="status">
          Camera access is off. Allow it in Settings.
        </p>
      )}
      {showStructure && (
        <RoundStructureSheet onClose={() => setShowStructure(false)} />
      )}

      <button
        onClick={onStart}
        className="sticky-start-button"
        style={{
          all: "unset",
          width: "300px",
          fontSize: "1.25rem",
          fontWeight: 700,
          color: "white",
          background:
            "linear-gradient(135deg, #4ade80 0%, #22d3ee 50%, #3b82f6 100%)",
          borderRadius: "1rem",
          border: "1px solid rgba(255,255,255,0.1)",
          boxShadow: "0 12px 24px rgba(34,197,94,0.25)",
          padding: "0.75rem 2rem",
          cursor: "pointer",
          maxWidth: "calc(100vw - 32px)",
          boxSizing: "border-box",
          textAlign: "center",
          marginTop: "0.25rem",
        }}
      >
        Let's Go!
      </button>
    </div>
  );
};

// --- Stepper sub-component (used for Rounds, Length, Rest) ---
interface StepperProps {
  label: string;
  value: string;
  onDec: () => void;
  onInc: () => void;
}

const Stepper: React.FC<StepperProps> = ({ label, value, onDec, onInc }) => (
  <div style={cellStyle}>
    <div style={miniLabelStyle}>{label}</div>
    <div style={miniRowStyle}>
      <button
        type="button"
        onClick={onDec}
        style={miniBtnStyle}
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        −
      </button>
      <span style={miniValueStyle}>{value}</span>
      <button
        type="button"
        onClick={onInc}
        style={miniBtnStyle}
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        +
      </button>
    </div>
  </div>
);

// --- compact-control styles ---
const cellStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "0.25rem",
};

const miniLabelStyle: React.CSSProperties = {
  fontSize: "0.6rem",
  fontWeight: 500,
  color: "rgba(255,255,255,0.7)",
  letterSpacing: "0.05em",
  textTransform: "uppercase",
};

const miniRowStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.375rem",
};

const miniBtnStyle: React.CSSProperties = {
  all: "unset",
  cursor: "pointer",
  width: "1.25rem",
  height: "1.5rem",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  color: "rgba(255,255,255,0.55)",
  fontSize: "1rem",
  fontWeight: 500,
  lineHeight: 1,
};

const miniValueStyle: React.CSSProperties = {
  minWidth: "1.75rem",
  textAlign: "center",
  color: "white",
  fontSize: "1.15rem",
  fontWeight: 700,
};
