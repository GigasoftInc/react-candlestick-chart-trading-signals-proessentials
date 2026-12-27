import { COMPANIES, type Stock } from './stocks';

interface Props {
  stocks: Record<string, Stock>;
  selected: string;
  onSelect: (symbol: string) => void;
}

export function WatchList({ stocks, selected, onSelect }: Props) {
  return (
    <nav className="watch-list" aria-label="Stocks">
      {Object.entries(COMPANIES).map(([symbol, company]) => {
        const [before, last] = stocks[symbol]?.close.slice(-2) ?? [];
        const change = last === undefined ? undefined : (100 * (last - before)) / before;
        return (
          <button key={symbol} aria-pressed={symbol === selected} onClick={() => onSelect(symbol)}>
            <strong>{symbol}</strong>
            <span>{company}</span>
            <span>{last?.toFixed(2)}</span>
            <span className={change === undefined || change >= 0 ? 'up' : 'down'}>{change !== undefined && percent(change)}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function percent(value: number) {
  return `${value < 0 ? '' : '+'}${value.toFixed(2)}%`;
}
