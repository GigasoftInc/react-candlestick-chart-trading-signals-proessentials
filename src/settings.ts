/** Trading days on the screen, 0 for all. */
export const PERIODS = { '3 months': 63, '6 months': 126, '1 year': 252, '5 years': 0 };
export const STYLES = { candlestick: 'Candlestick', ohlc: 'OHLC', line: 'Line' };
export const STUDIES = { bollinger: 'Bollinger', volume: 'Volume', rsi: 'RSI', stochastic: 'Stochastic', signals: 'Signals' };

export type Style = keyof typeof STYLES;
export type Study = keyof typeof STUDIES;

export interface Settings {
  symbol: string;
  /** A new object with every click, so the same period again goes back to the latest days. */
  period: { days: number };
  style: Style;
  studies: Record<Study, boolean>;
  /** The vertical line that marks a day. */
  cursor: boolean;
}

export type Change =
  | { set: 'symbol'; to: string }
  | { set: 'period'; to: { days: number } }
  | { set: 'style'; to: Style }
  | { set: 'cursor'; to: boolean }
  | { toggle: Study };

export const START: Settings = {
  symbol: 'MSFT',
  period: { days: PERIODS['6 months'] },
  style: 'candlestick',
  studies: { bollinger: true, volume: true, rsi: true, stochastic: true, signals: true },
  cursor: false,
};

export function change(settings: Settings, action: Change): Settings {
  if ('toggle' in action) {
    const { studies } = settings;
    return { ...settings, studies: { ...studies, [action.toggle]: !studies[action.toggle] } };
  }
  return { ...settings, [action.set]: action.to };
}
