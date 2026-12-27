import { useEffect, useReducer } from 'react';
import { change, PERIODS, START } from './settings';
import { StockView } from './StockView';
import { Toolbar } from './Toolbar';
import { useStocks } from './useStocks';
import { WatchList } from './WatchList';

export function App() {
  const { stocks, error } = useStocks();
  const [settings, onChange] = useReducer(change, START);
  const stock = stocks[settings.symbol];

  // A phone starts with fewer days, so the candles stay wide enough.
  useEffect(() => {
    if (window.innerWidth < 600) onChange({ set: 'period', to: { days: PERIODS['3 months'] } });
  }, []);

  return (
    <main>
      <header>
        <h1>React Candlestick Chart with Trading Signals</h1>
        <p>
          <a href="https://gigasoft.com/react-chart-library">React chart library by Gigasoft</a>
          <a href="https://github.com/GigasoftInc/react-candlestick-chart-trading-signals-proessentials">Source on GitHub</a>
        </p>
      </header>
      <WatchList stocks={stocks} selected={settings.symbol} onSelect={symbol => onChange({ set: 'symbol', to: symbol })} />
      <section>
        <Toolbar settings={settings} onChange={onChange} />
        {error && <p role="alert">{error}</p>}
        {stock && <StockView stock={stock} settings={settings} onChange={onChange} />}
      </section>
      <footer>Prices until January 2, 2026. Example signals, not investment advice.</footer>
    </main>
  );
}
