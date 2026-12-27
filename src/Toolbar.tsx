import type { Dispatch } from 'react';
import { PERIODS, STUDIES, STYLES, type Change, type Settings, type Style, type Study } from './settings';

interface Props {
  settings: Settings;
  onChange: Dispatch<Change>;
}

export function Toolbar({ settings, onChange }: Props) {
  return (
    <div className="toolbar">
      <div role="group" aria-label="Period">
        {Object.entries(PERIODS).map(([name, days]) =>
          <button key={name} aria-pressed={days === settings.period.days} onClick={() => onChange({ set: 'period', to: { days } })}>{name}</button>)}
      </div>
      <div role="group" aria-label="Chart type">
        {Object.entries(STYLES).map(([style, name]) =>
          <button key={style} aria-pressed={style === settings.style} onClick={() => onChange({ set: 'style', to: style as Style })}>{name}</button>)}
      </div>
      <div role="group" aria-label="Studies">
        {Object.entries(STUDIES).map(([study, name]) => (
          <label key={study}>
            <input type="checkbox" checked={settings.studies[study as Study]} onChange={() => onChange({ toggle: study as Study })} />
            {name}
          </label>
        ))}
        <label>
          <input type="checkbox" checked={settings.cursor} onChange={event => onChange({ set: 'cursor', to: event.target.checked })} />
          Cursor
        </label>
      </div>
    </div>
  );
}
