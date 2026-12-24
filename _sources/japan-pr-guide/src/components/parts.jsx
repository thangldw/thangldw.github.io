import { useEffect, useState } from "react";
import { Mountain } from "../art";
import { isValidFilingDate } from "../domain/policy";

const EARLIEST = "2026-10-01";
const isUsable = (date) => isValidFilingDate(date) && date >= EARLIEST && date <= "2099-12-31";

/** Typing a date passes through invalid values; only a complete one is used, and leaving the field restores the last good date. */
export function DateField({ label, value, onChange }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <label className="field">{label}
      <input
        max="2099-12-31"
        min={EARLIEST}
        onBlur={() => setDraft(value)}
        onChange={(event) => { setDraft(event.target.value); if (isUsable(event.target.value)) onChange(event.target.value); }}
        type="date"
        value={draft}
      />
    </label>
  );
}

export function Choice({ label, options, value, onChange }) {
  return (
    <div aria-label={label} className="choice" role="group">
      {options.map(([key, text]) => <button aria-pressed={key === value} key={String(key)} onClick={() => onChange(key)} type="button">{text}</button>)}
    </div>
  );
}

export function CheckItem({ checked, onChange, children }) {
  return <li><label><input checked={checked} onChange={onChange} type="checkbox" /><span>{children}</span></label></li>;
}

export function ScorePanel({ copy, score, mood, pr, near, children }) {
  return (
    <div className="card panel">
      <Mountain copy={copy} mood={mood} pr={pr} score={score} />
      <div className="total"><b data-testid="score">{score}</b><span>{copy.ui.selfReported}</span></div>
      {near ? <p className="near">{near}</p> : null}
      {children}
    </div>
  );
}

export function Warnings({ copy, result }) {
  return result.warnings.map((id) => <p className="note cool" key={id}>{copy.warnings[id]}</p>);
}
