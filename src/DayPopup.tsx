import type { CSSProperties, ReactNode } from 'react';
import type { Settings } from './settings';
import type { Pointed } from './StockChart';
import type { Stock } from './stocks';
import type { Studies } from './studies';
import { percent } from './WatchList';

interface Props {
  stock: Stock;
  studies: Studies;
  settings: Settings;
  pointed: Pointed;
  /** Left of the place instead of right of it. */
  leftSide: boolean;
}

/** Everything about one day, beside the place that was pointed at. */
export function DayPopup({ stock, studies, settings, pointed: { day, x, y }, leftSide }: Props) {
  const { open, high, low, close, volume, labels } = stock;
  const { bollinger, rsi, stochastic, signals } = studies;
  const shown = settings.studies;
  const change = day > 0 ? (100 * (close[day] - close[day - 1])) / close[day - 1] : 0;
  const signal = shown.signals ? signals.find(found => found.day === day) : undefined;

  const place = { '--x': `${x}px`, '--y': `${y}px` } as CSSProperties;

  return (
    <div className={`popup ${change >= 0 ? 'rise' : 'fall'} ${leftSide ? 'left' : ''}`} style={place}>
      <strong>{labels[day]}</strong>
      {signal && <strong className={signal.kind === 'buy' ? 'up' : 'down'}>{signal.kind === 'buy' ? 'Buy signal' : 'Sell signal'}</strong>}
      <dl>
        <Row label="Open" value={open[day].toFixed(2)} />
        <Row label="High" value={high[day].toFixed(2)} />
        <Row label="Low" value={low[day].toFixed(2)} />
        <Row label="Close" value={close[day].toFixed(2)} />
        <Row label="Change" value={<span className={change >= 0 ? 'up' : 'down'}>{percent(change)}</span>} />
        {shown.volume && <Row label="Volume" value={`${(volume[day] / 1e6).toFixed(1)} M`} />}
        {shown.bollinger && <Row label="Bollinger upper" value={bollinger.upper[day]?.toFixed(2)} />}
        {shown.bollinger && <Row label="Average 20 days" value={bollinger.middle[day]?.toFixed(2)} />}
        {shown.bollinger && <Row label="Bollinger lower" value={bollinger.lower[day]?.toFixed(2)} />}
        {shown.rsi && <Row label="RSI" value={rsi[day]?.toFixed(1)} />}
        {shown.stochastic && <Row label="%K" value={stochastic.k[day]?.toFixed(1)} />}
        {shown.stochastic && <Row label="%D" value={stochastic.d[day]?.toFixed(1)} />}
      </dl>
    </div>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return value === undefined ? null : <><dt>{label}</dt><dd>{value}</dd></>;
}
