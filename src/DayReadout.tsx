import type { Stock } from './stocks';
import { percent } from './WatchList';

/** The prices of one day. */
export function DayReadout({ stock, day }: { stock: Stock; day: number }) {
  const { open, high, low, close, volume, labels } = stock;
  const change = day > 0 ? (100 * (close[day] - close[day - 1])) / close[day - 1] : 0;
  return (
    <dl className="readout">
      <div><dt>{stock.symbol}</dt><dd>{labels[day]}</dd></div>
      <div><dt>Open</dt><dd>{open[day].toFixed(2)}</dd></div>
      <div><dt>High</dt><dd>{high[day].toFixed(2)}</dd></div>
      <div><dt>Low</dt><dd>{low[day].toFixed(2)}</dd></div>
      <div><dt>Close</dt><dd>{close[day].toFixed(2)}</dd></div>
      <div><dt>Change</dt><dd className={change >= 0 ? 'up' : 'down'}>{percent(change)}</dd></div>
      <div><dt>Volume</dt><dd>{(volume[day] / 1e6).toFixed(1)} M</dd></div>
    </dl>
  );
}
