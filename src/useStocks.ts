import { useEffect, useState } from 'react';
import { COMPANIES, loadStock, type Stock } from './stocks';

/** Loads all stocks at once. Each one is there as soon as it has arrived. */
export function useStocks() {
  const [stocks, setStocks] = useState<Record<string, Stock>>({});
  const [error, setError] = useState<string>();

  useEffect(() => {
    let mounted = true;
    for (const symbol of Object.keys(COMPANIES)) {
      loadStock(symbol).then(
        stock => { if (mounted) setStocks(loaded => ({ ...loaded, [symbol]: stock })); },
        (reason: Error) => { if (mounted) setError(reason.message); });
    }
    return () => { mounted = false; };
  }, []);

  return { stocks, error };
}
