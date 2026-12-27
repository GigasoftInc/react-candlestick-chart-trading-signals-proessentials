export interface Stock {
  symbol: string;
  /** Serial dates, as in Excel and .NET ToOADate. */
  dates: number[];
  labels: string[];
  open: number[];
  high: number[];
  low: number[];
  close: number[];
  volume: number[];
}

export const COMPANIES: Record<string, string> = {
  MSFT: 'Microsoft',
  AAPL: 'Apple',
  AMD: 'AMD',
  AMZN: 'Amazon',
  CSCO: 'Cisco',
  META: 'Meta',
  NFLX: 'Netflix',
  QCOM: 'Qualcomm',
  SBUX: 'Starbucks',
  TSLA: 'Tesla',
};

const MILLISECONDS_PER_DAY = 86_400_000;
const SERIAL_DATE_ZERO = Date.UTC(1899, 11, 30);
const amount = (text: string) => Number(text.replace('$', ''));

/** Five years of daily prices, oldest first. */
export async function loadStock(symbol: string): Promise<Stock> {
  const response = await fetch(`./data/${symbol}.csv`);
  if (!response.ok) throw new Error(`${symbol}: HTTP ${response.status}`);
  const lines = (await response.text()).trim().split(/\r?\n/).slice(1).reverse();

  const stock: Stock = { symbol, dates: [], labels: [], open: [], high: [], low: [], close: [], volume: [] };
  for (const line of lines) {
    const [date, close, volume, open, high, low] = line.split(',');
    const [month, day, year] = date.split('/').map(Number);
    stock.dates.push((Date.UTC(year, month - 1, day) - SERIAL_DATE_ZERO) / MILLISECONDS_PER_DAY);
    stock.labels.push(date);
    stock.open.push(amount(open));
    stock.high.push(amount(high));
    stock.low.push(amount(low));
    stock.close.push(amount(close));
    stock.volume.push(amount(volume));
  }
  return stock;
}
