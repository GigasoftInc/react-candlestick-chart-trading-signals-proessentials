import { useRef, type MouseEvent, type PointerEvent } from 'react';
import { PERGB, Pego, type PegoChart, type PegoEnums } from 'proessentials-react';
import type { Settings } from './settings';
import type { Stock } from './stocks';
import type { Series, Studies } from './studies';

const BACKGROUND = PERGB(255, 17, 24, 32);
const TEXT = PERGB(255, 220, 226, 232);
const GRID = PERGB(255, 130, 144, 158);
const GREEN = PERGB(255, 40, 190, 110);
const RED = PERGB(255, 235, 70, 70);
const BLUE = PERGB(255, 64, 156, 255);
const YELLOW = PERGB(255, 230, 180, 40);
const CYAN = PERGB(255, 110, 200, 220);

/** Marks a day without a value. */
const NONE = -1e9;

const CURSOR_MENU = 1;

/** A day, and where it was pointed at, in pixels of the chart. */
export interface Pointed {
  day: number;
  x: number;
  y: number;
}

interface Props {
  stock: Stock;
  studies: Studies;
  settings: Settings;
  /** The day under the mouse or the one the cursor has moved to, undefined outside of the chart. */
  onPoint: (pointed?: Pointed) => void;
  /** The cursor was switched on or off in the chart. */
  onCursor: (on: boolean) => void;
  /** The day of the cursor, undefined when it is off. */
  onCursorDay: (day?: number) => void;
}

/** One chart with a price axis and an axis for each study below it. */
export function StockChart({ stock, studies, settings, onPoint, onCursor, onCursorDay }: Props) {
  const chart = useRef<PegoChart>(null);
  const shownPeriod = useRef(settings.period);
  const { period } = settings;

  function pointed({ currentTarget, clientX, clientY }: MouseEvent<HTMLDivElement>): Pointed | undefined {
    const { left, top } = currentTarget.getBoundingClientRect();
    const [x, y] = [clientX - left, clientY - top];
    const day = chart.current ? dayAt(chart.current, stock, x, y) : undefined;
    return day === undefined ? undefined : { day, x, y };
  }

  function point(event: MouseEvent<HTMLDivElement>) {
    // The right button opens the popup menu.
    onPoint(event.button === 2 ? undefined : pointed(event));
  }

  function press(event: PointerEvent<HTMLDivElement>) {
    const at = pointed(event);
    if (settings.cursor && event.button === 0 && at) {
      chart.current!.PeUserInterface.Cursor.Point = at.day;
      chart.current!.PeFunction.ResetImage();
    }
    point(event);
  }

  function leave(event: PointerEvent<HTMLDivElement>) {
    // A finger leaves the chart with every tap, the popup stays with the cursor then.
    if (event.pointerType === 'mouse' || !settings.cursor) onPoint(undefined);
  }

  return (
    <Pego
      ref={chart}
      className="chart"
      deps={[stock, studies, settings]}
      onInit={(Pego1, E) => {
        initialize(Pego1, E);
        connectCursor(Pego1, E, onPoint, onCursor, onCursorDay);
        draw(Pego1, E, stock, studies, settings);
        showLatest(Pego1, E, stock, period.days);
        shownPeriod.current = period;
      }}
      onUpdate={(Pego1, E) => {
        // Another stock or study keeps the days on the screen, a new period starts at the latest day.
        draw(Pego1, E, stock, studies, settings);
        if (shownPeriod.current !== period) showLatest(Pego1, E, stock, period.days);
        shownPeriod.current = period;
        onCursorDay(settings.cursor ? Pego1.PeUserInterface.Cursor.Point : undefined);
      }}
      onPointerMove={point}
      onPointerDown={press}
      onPointerUp={point}
      onPointerLeave={leave}
      onWheel={point}
    />
  );
}

function initialize(Pego1: PegoChart, E: PegoEnums) {
  Pego1.PeString.MainTitle = '';
  Pego1.PeString.SubTitle = '';
  Pego1.PeString.XAxisLabel = '';

  Pego1.PeColor.BitmapGradientMode = false;
  Pego1.PeColor.QuickStyle = E.QuickStyle.DarkNoBorder;
  Pego1.PeColor.Desk = BACKGROUND;
  Pego1.PeColor.GraphBackground = BACKGROUND;
  Pego1.PeColor.GraphForeground = GRID;
  Pego1.PeColor.Text = TEXT;
  Pego1.PeFont.Fixed = true;
  Pego1.PeFont.FontSize = E.FontSize.Medium;
  Pego1.PeFont.GraphAnnotationTextSize = 90;

  // One point per trading day.
  Pego1.PeData.NullDataValue = NONE;
  Pego1.PeData.DateTimeMode = true;
  Pego1.PeData.UsingXDataii = true;
  Pego1.PeData.DeltasPerDay = 1;
  Pego1.PeData.DeltaX = -1;
  Pego1.PeData.Precision = E.DataPrecision.TwoDecimals;
  Pego1.PeGrid.Option.YearMonthDayPrompt = E.YearMonthDayPrompt.InsideTop;
  Pego1.PeGrid.Option.MonthLabelType = E.MonthLabelType.ThreeCharacters;

  Pego1.PeGrid.Option.MultiAxisStyle = E.MultiAxisStyle.SeparateAxes;
  Pego1.PeGrid.Option.YAxisOnRight = true;
  Pego1.PeGrid.LineControl = E.GridLineControl.Both;
  Pego1.PeGrid.Style = E.GridStyle.Dot;
  Pego1.PeUserInterface.Allow.MultiAxesSizing = true;
  Pego1.PeLegend.Style = E.LegendStyle.OneLineTopOfAxis;
  Pego1.PeLegend.SimpleLine = true;
  Pego1.PePlot.Option.SpecificPlotModeColor = true;
  Pego1.PePlot.Option.OhlcMinWidth = 4;
  Pego1.PePlot.DataShadows = E.DataShadows.None;

  // The scroll bar goes back in time, the price axis follows the visible days.
  Pego1.PeUserInterface.Scrollbar.ScrollingScaleControl = true;
  Pego1.PeUserInterface.Scrollbar.MouseWheelFunction = E.MouseWheelFunction.HorizontalZoom;
  Pego1.PeUserInterface.Scrollbar.MouseDraggingX = true;
  Pego1.PeUserInterface.Allow.Zooming = E.AllowZooming.Horizontal;
  Pego1.PeUserInterface.Allow.ZoomStyle = E.ZoomStyle.Ro2Not;
  Pego1.PeUserInterface.Allow.FocalRect = false;
  Pego1.PeUserInterface.Menu.DataShadow = E.MenuControl.Hide;
  Pego1.PeConfigure.ImageAdjustTop = 50;
  Pego1.PeConfigure.PrepareImages = true;
  Pego1.PeConfigure.CacheBmp = true;
}

/** A click on a candle switches the cursor on, the popup menu switches it on and off, the arrow keys move it. */
function connectCursor(
  Pego1: PegoChart, E: PegoEnums, onPoint: Props['onPoint'], onCursor: Props['onCursor'], onCursorDay: Props['onCursorDay'],
) {
  const { Cursor, HotSpot, Menu } = Pego1.PeUserInterface;
  Cursor.PromptStyle = E.CursorPromptStyle.None;
  HotSpot.Data = true;
  HotSpot.Size = E.HotSpotSize.Large;
  Menu.CustomMenuText[0] = '|';
  Menu.CustomMenuText[CURSOR_MENU] = 'Cursor';
  Menu.CustomMenuLocation[0] = E.CustomMenuLocation.Bottom;
  Menu.CustomMenuLocation[CURSOR_MENU] = E.CustomMenuLocation.Bottom;

  Pego1.PeDataHotSpot.add((_, event) => {
    if (Cursor.Mode !== E.CursorMode.NoCursor) return;
    // The point can only be set while the cursor is on.
    Cursor.Mode = E.CursorMode.Point;
    Cursor.Point = event.point as number;
    onCursor(true);
  });
  Pego1.PeCursorMoved.add((_, event) => {
    const day = event.point as number;
    onCursorDay(day);
    const { ok, pixelX, pixelY } = Pego1.PeFunction.ConvPixelToGraph(0, 0, { graphX: day + 1, graphY: Pego1.PeData.Y[0][day], viceVersa: true });
    if (ok) onPoint({ day, x: pixelX, y: pixelY });
  });
  Pego1.PeCustomMenu.add((_, event) => {
    if (event.menuIndex === CURSOR_MENU) onCursor(Cursor.Mode === E.CursorMode.NoCursor);
  });
}

interface Line {
  label: string;
  color: number;
  values: Series;
}

interface Axis {
  /** Part of the height, compared with the other axes. */
  share: number;
  method: number;
  lines: Line[];
  /** A fixed scale from 0 to 100 with lines at these values. */
  marks?: number[];
}

function draw(Pego1: PegoChart, E: PegoEnums, stock: Stock, values: Studies, { style, studies, cursor }: Settings) {
  const { open, high, low, close, volume } = stock;
  const days = close.length;

  const price: Axis = { share: 7, method: E.GraphPlottingMethod.SpecificPlotMode, lines: [] };
  if (style === 'line') {
    price.method = E.GraphPlottingMethod.Line;
    price.lines.push({ label: 'Close', color: BLUE, values: close });
  } else {
    price.lines.push(
      { label: 'High', color: TEXT, values: high }, { label: 'Low', color: RED, values: low },
      { label: 'Open', color: RED, values: open }, { label: 'Close', color: GREEN, values: close });
  }
  if (studies.bollinger) {
    const { upper, middle, lower } = values.bollinger;
    price.lines.push(
      { label: 'Bollinger upper', color: CYAN, values: upper }, { label: 'Average 20 days', color: YELLOW, values: middle },
      { label: 'Bollinger lower', color: CYAN, values: lower });
  }

  const axes = [price];
  if (studies.volume) {
    axes.push({ share: 1.3, method: E.GraphPlottingMethod.Bar, lines: [{ label: 'Volume', color: BLUE, values: volume }] });
  }
  if (studies.rsi) {
    axes.push({ share: 1.7, method: E.GraphPlottingMethod.Line, lines: [{ label: 'RSI 10', color: GREEN, values: values.rsi }], marks: [30, 70] });
  }
  if (studies.stochastic) {
    axes.push({
      share: 1.7, method: E.GraphPlottingMethod.Line, marks: [20, 80],
      lines: [{ label: 'Stochastic %K 30', color: CYAN, values: values.stochastic.k }, { label: '%D 15', color: YELLOW, values: values.stochastic.d }],
    });
  }

  const lines = axes.flatMap(axis => axis.lines);
  Pego1.PeData.Subsets = lines.length;
  Pego1.PeData.Points = days;
  Pego1.PeData.StartTime = stock.dates[0];
  Pego1.PeData.Y.CopyFrom(lines.flatMap(line => line.values.map(value => value ?? NONE)), lines.length, days);
  stock.dates.forEach((date, day) => { Pego1.PeData.Xii[0][day] = date; });
  stock.labels.forEach((label, day) => { Pego1.PeData.PointLabels[day] = label; });
  lines.forEach(({ label, color }, subset) => {
    Pego1.PeString.SubsetLabels[subset] = label;
    Pego1.PeColor.SubsetColors[subset] = color;
    Pego1.PePlot.SubsetLineTypes[subset] = E.LineType.ThinSolid;
  });

  const { Line, Graph } = Pego1.PeAnnotation;
  Line.YAxis.clear();
  Pego1.PeGrid.MultiAxesSubsets.clear();
  Pego1.PeGrid.MultiAxesProportions.clear();
  const height = axes.reduce((sum, axis) => sum + axis.share, 0);
  let mark = 0;
  axes.forEach((axis, index) => {
    Pego1.PeGrid.MultiAxesSubsets[index] = axis.lines.length;
    Pego1.PeGrid.MultiAxesProportions[index] = axis.share / height;
    Pego1.PeGrid.WorkingAxis = index;
    Pego1.PePlot.Method = axis.method;
    Pego1.PeString.YAxisLabel = '';
    Pego1.PeGrid.Option.ShowYAxis = E.ShowAxis.GridNumbers;
    Pego1.PeGrid.Configure.ManualScaleControlY = axis.marks ? E.ManualScaleControl.MinMax : E.ManualScaleControl.None;
    Pego1.PeGrid.Configure.ManualMinY = 0;
    Pego1.PeGrid.Configure.ManualMaxY = 100;
    for (const value of axis.marks ?? []) {
      Line.YAxis[mark] = value;
      Line.YAxisAxis[mark] = index;
      Line.YAxisType[mark] = E.LineAnnotationType.Dash;
      Line.YAxisColor[mark] = GRID;
      mark++;
    }
  });
  Line.YAxisShow = true;
  Pego1.PeGrid.WorkingAxis = 0;
  if (style !== 'line') {
    Pego1.PePlot.SpecificPlotMode = style === 'ohlc' ? E.SpecificPlotMode.OpenHighLowClose : E.SpecificPlotMode.BoxPlot;
  }
  Pego1.PePlot.ComparisonSubsets = style !== 'line' && studies.bollinger ? 3 : 0;

  Graph.X.clear();
  if (studies.signals) {
    values.signals.forEach(({ day, kind }, index) => {
      const buy = kind === 'buy';
      Graph.X[index] = day + 1;
      Graph.Y[index] = buy ? low[day] * 0.985 : high[day] * 1.015;
      Graph.Type[index] = buy ? E.GraphAnnotationType.SmallUpTriangleSolid : E.GraphAnnotationType.SmallDownTriangleSolid;
      Graph.Color[index] = buy ? GREEN : RED;
      // The code |C puts a text below its point, |c above it.
      Graph.Text[index] = buy ? '|CBuy' : '|cSell';
    });
  }
  Graph.Show = studies.signals;
  Pego1.PeAnnotation.Show = true;

  const { Cursor, Menu } = Pego1.PeUserInterface;
  const starts = cursor && Cursor.Mode === E.CursorMode.NoCursor;
  Cursor.Mode = cursor ? E.CursorMode.Point : E.CursorMode.NoCursor;
  // Another stock can have fewer days.
  if (starts || Cursor.Point >= days) showCursor(Pego1, E, days);
  Menu.CustomMenuState[CURSOR_MENU][0] = cursor ? E.CustomMenuState.Checked : E.CustomMenuState.UnChecked;

  Pego1.PeFunction.ReinitializeResetImage();
}

/** Moves the cursor to the latest visible day, unless its own day is visible. */
function showCursor(Pego1: PegoChart, E: PegoEnums, days: number) {
  const { Cursor, Scrollbar } = Pego1.PeUserInterface;
  if (Cursor.Mode === E.CursorMode.NoCursor) return;
  const first = Scrollbar.HorzScrollPos - 1;
  const last = Math.min(first + (Scrollbar.PointsToGraph || days), days) - 1;
  if (Cursor.Point < first || Cursor.Point > last) Cursor.Point = last;
}

/** Shows the last days of the stock, or all when days is 0. */
function showLatest(Pego1: PegoChart, E: PegoEnums, stock: Stock, days: number) {
  const { Scrollbar } = Pego1.PeUserInterface;
  Pego1.PeGrid.Zoom.Mode = false;
  Scrollbar.PointsToGraph = days;
  Pego1.PeFunction.ReinitializeResetImage();
  Scrollbar.HorzScrollPos = days === 0 ? 1 : stock.close.length - days + 1;
  showCursor(Pego1, E, stock.close.length);
  Pego1.PeFunction.ResetImage();
}

function dayAt(Pego1: PegoChart, stock: Stock, x: number, y: number): number | undefined {
  const { ok, graphX } = Pego1.PeFunction.ConvPixelToGraph(x, y);
  const day = Math.round(graphX) - 1;
  return ok && day >= 0 && day < stock.close.length ? day : undefined;
}
