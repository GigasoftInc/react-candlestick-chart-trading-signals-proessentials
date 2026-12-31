# React Candlestick Chart with Trading Signals, Bollinger Bands, RSI and Stochastic

A React stock chart in TypeScript. Ten stocks, five years of daily prices, candlestick, OHLC or line, with volume, Bollinger Bands, RSI, stochastic and buy and
sell signals on stacked axes in one chart. A popup shows all values of the day under the mouse, a vertical cursor marks a day. Drawn by the C++ engine of ProEssentials in WebAssembly.

**See this repo live now in your browser:**
**[Live React candlestick chart demo with trading signals](https://gigasoft.com/react-candlestick-chart-live-demo/)**. Nothing to install.

![React candlestick chart with a popup of all values of a day, a vertical cursor, Bollinger Bands, buy and sell signals, volume, RSI and stochastic](docs/React-Candlestick-Chart-Trading-Signals-ProEssentials.jpg)

- [React chart library](https://gigasoft.com/react-chart-library), what the library does
- [proessentials-react on npm](https://www.npmjs.com/package/proessentials-react)
- [28 React chart examples](https://github.com/GigasoftInc/react-chart-examples-typescript-proessentials), one file each: line, bar, pie, contour, real-time, 3D
- [React 3D surface, heatmap and candlestick examples](https://github.com/GigasoftInc/proessentials-js-react-charts), four charts that share React state
- [React real-time heatmap](https://github.com/GigasoftInc/react-realtime-heatmap-spectrogram-proessentials), live audio spectrogram with microphone
- [React 3D surface chart](https://github.com/GigasoftInc/react-3d-surface-chart-webgpu-proessentials), 1.8 million points on WebGPU, or your own picture
- [React 3D animation of DNA repair](https://github.com/GigasoftInc/react-3d-animation-molecular-modeling-visualization-dna-repair-proessentials), a molecular model with four enzymes at work
- [React real-time 3D surface](https://github.com/GigasoftInc/react-realtime-3d-surface-spectrogram-webgpu-proessentials), a ripple tank and a 3D spectrogram, all points new in every picture
- [React high performance chart](https://github.com/GigasoftInc/react-fastest-high-performance-chart-webgpu-proessentials), 100 million points, all new in every frame
- [React CT and MRI viewer](https://github.com/GigasoftInc/react-ct-mri-dicom-nifti-viewer-proessentials), opens DICOM and NIfTI, with 3D, slices, profile and histogram
- [React LiDAR viewer](https://github.com/GigasoftInc/react-lidar-point-cloud-viewer-las-laz-proessentials), opens LAS and LAZ, with map and cross section
- [React 3D weather radar](https://github.com/GigasoftInc/react-nexrad-3d-weather-radar-viewer-proessentials), live NEXRAD scans, storms in 3D
- A similar chart in C#: [WPF](https://github.com/GigasoftInc/wpf-chart-financial-ohlc-trading-signals-proessentials),
  [WinForms](https://github.com/GigasoftInc/winforms-chart-financial-ohlc-trading-signals-studies-proessentials),
  [WinUI](https://github.com/GigasoftInc/winui-chart-financial-ohlc-trading-signals-proessentials)

---

## Run it

```
git clone https://github.com/GigasoftInc/react-candlestick-chart-trading-signals-proessentials.git
cd react-candlestick-chart-trading-signals-proessentials
npm install
npm start
```

Then open the address it prints.

---

## What is in it

| file | shows |
| --- | --- |
| `src/StockChart.tsx` | The chart, one component: a price axis and an axis for each study below it, and the cursor |
| `src/StockView.tsx` | The chart with what follows the mouse: the popup and the line of prices |
| `src/DayPopup.tsx` | The popup, a plain React component over the chart |
| `src/studies.ts` | Moving average, Bollinger Bands, RSI, stochastic and signals, plain functions without chart code |
| `src/useStocks.ts` | A hook that loads all stocks at once, each is there as soon as it has arrived |
| `src/settings.ts` | Stock, period, chart type, studies and cursor in one reducer |
| `src/WatchList.tsx`, `src/Toolbar.tsx`, `src/DayReadout.tsx` | Plain React around the chart |

React owns the settings, the chart draws them. `onInit` runs once, `onUpdate` when the stock or a setting changes. Shortened:

```tsx
<Pego
  ref={chart}
  deps={[stock, studies, settings]}
  onInit={(Pego1, E) => {
    initialize(Pego1, E);
    draw(Pego1, E, stock, studies, settings);
  }}
  onUpdate={(Pego1, E) => draw(Pego1, E, stock, studies, settings)}
  onPointerMove={event => onPoint(pointed(event))}
/>
```

The chart converts the place of the mouse to a day, the popup is JSX and CSS with that day as a prop. It can show whatever your app knows about the day:

```ts
const { ok, graphX } = Pego1.PeFunction.ConvPixelToGraph(x, y);
```

The cursor belongs to the chart. A checkbox, a click on a candle and the popup menu all switch the same React setting:

```ts
Cursor.Mode = cursor ? E.CursorMode.Point : E.CursorMode.NoCursor;
```

The axes are built from the studies that are switched on. All values go to the chart in one call:

```ts
Pego1.PeData.Subsets = lines.length;
Pego1.PeData.Points = days;
Pego1.PeData.Y.CopyFrom(values, lines.length, days);
```

Another stock takes about 8 milliseconds, all studies included, measured in Chrome with 1,256 days.

---

## The studies

| study | settings |
| --- | --- |
| Bollinger Bands | 20 days, 2 standard deviations |
| RSI | 10 days, smoothing by Wilder, lines at 30 and 70 |
| Stochastic | %K of 30 days, %D is its average of 15 days, lines at 20 and 80 |
| Sell | %D has fallen by more than 6 within 7 days, from above 60 |
| Buy | After a sell signal, %D is higher than 7 days before |

A signal is shown on the day on which it is known. No later price is used.

**Example signals, not investment advice.** The prices are daily prices from January 4, 2021 to January 2, 2026, one CSV file per stock in `public/data`.

---

## Controls

| Input | Action |
| --- | --- |
| Mouse wheel | Zoom in time |
| Drag in the chart | Zoom to the box |
| Scroll bar | Go back in time |
| Mouse over the chart | Popup with the prices, studies and signal of that day |
| Click on a candle | Switches the vertical cursor on |
| Click in the chart | Moves the cursor to that day |
| Left and right arrow key | Move the cursor by one day, the popup follows |
| Click on a period | Back to the latest days |
| Another stock or study | Keeps the days on the screen |
| Right click | Menu with cursor, table, export and styles |

---

## License

ProEssentials is a commercial product, free for commercial use under USD 250,000 annual revenue. See [PEJS-LICENSE.md](PEJS-LICENSE.md) and
[gigasoft.com/license](https://gigasoft.com/license). The React component `proessentials-react` is MIT licensed.
