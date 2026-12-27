/** One value per day. The first days have none, until a study has enough prices. */
export type Series = (number | undefined)[];

export interface Signal {
  /** Index of the day on which the signal is known. */
  day: number;
  kind: 'buy' | 'sell';
}

export interface Studies {
  bollinger: { upper: Series; middle: Series; lower: Series };
  rsi: Series;
  stochastic: { k: Series; d: Series };
  signals: Signal[];
}

/** All studies of a stock. */
export function analyze({ high, low, close }: { high: number[]; low: number[]; close: number[] }): Studies {
  const oscillator = stochastic(high, low, close);
  return { bollinger: bollinger(close), rsi: rsi(close), stochastic: oscillator, signals: signals(oscillator.d) };
}

/** Simple moving average. */
export function average(values: Series, days: number): Series {
  return values.map((_, day) => {
    const window = lastDays(values, day, days);
    return window && window.reduce((sum, value) => sum + value, 0) / days;
  });
}

/** Moving average with a band above and below it, as wide as a number of standard deviations. */
export function bollinger(close: number[], days = 20, deviations = 2) {
  const middle = average(close, days);
  const width = middle.map((mean, day) => {
    if (mean === undefined) return undefined;
    const squares = lastDays(close, day, days)!.map(price => (price - mean) ** 2);
    return deviations * Math.sqrt(squares.reduce((sum, square) => sum + square, 0) / days);
  });
  return {
    upper: middle.map((mean, day) => mean === undefined ? undefined : mean + width[day]!),
    middle,
    lower: middle.map((mean, day) => mean === undefined ? undefined : mean - width[day]!),
  };
}

/** Relative Strength Index with Wilder's smoothing, 0 to 100. */
export function rsi(close: number[], days = 10): Series {
  const result: Series = close.map(() => undefined);
  let gain = 0;
  let loss = 0;
  for (let day = 1; day < close.length; day++) {
    const change = close[day] - close[day - 1];
    const up = Math.max(change, 0);
    const down = Math.max(-change, 0);
    if (day <= days) {
      gain += up / days;
      loss += down / days;
    } else {
      gain = (gain * (days - 1) + up) / days;
      loss = (loss * (days - 1) + down) / days;
    }
    if (day >= days) result[day] = gain + loss === 0 ? 50 : (100 * gain) / (gain + loss);
  }
  return result;
}

/** Stochastic oscillator: where the close is between the lowest and the highest price (k), and its average (d), 0 to 100. */
export function stochastic(high: number[], low: number[], close: number[], days = 30, smoothing = 15) {
  const k = close.map((price, day) => {
    if (day < days - 1) return undefined;
    const highest = Math.max(...lastDays(high, day, days)!);
    const lowest = Math.min(...lastDays(low, day, days)!);
    return highest === lowest ? 50 : (100 * (price - lowest)) / (highest - lowest);
  });
  return { k, d: average(k, smoothing) };
}

/**
 * Buy and sell signals, in turn, from the smoothed stochastic: sell when it falls by more than 6 within 7 days from above 60,
 * buy when it rises again. A signal uses no price after its day.
 */
export function signals(d: Series, days = 7): Signal[] {
  const found: Signal[] = [];
  let next: Signal['kind'] = 'sell';
  for (let day = days; day < d.length; day++) {
    const before = d[day - days];
    const now = d[day];
    if (before === undefined || now === undefined) continue;
    if (next === 'sell' ? now - before < -6 && before > 60 : now > before) {
      found.push({ day, kind: next });
      next = next === 'sell' ? 'buy' : 'sell';
      day += days;
    }
  }
  return found;
}

function lastDays(values: Series, day: number, days: number): number[] | undefined {
  const window = values.slice(Math.max(0, day - days + 1), day + 1);
  return window.length === days && window.every(value => value !== undefined) ? window as number[] : undefined;
}
