import { useEffect, useMemo, useRef, useState, type Dispatch } from 'react';
import { DayPopup } from './DayPopup';
import { DayReadout } from './DayReadout';
import type { Change, Settings } from './settings';
import { StockChart, type Pointed } from './StockChart';
import type { Stock } from './stocks';
import { analyze } from './studies';

interface Props {
  stock: Stock;
  settings: Settings;
  onChange: Dispatch<Change>;
}

/** The chart with the line above it and the popup. Only these follow the mouse, the rest of the page does not render again. */
export function StockView({ stock, settings, onChange }: Props) {
  const studies = useMemo(() => analyze(stock), [stock]);
  const area = useRef<HTMLDivElement>(null);
  const [pointed, setPointed] = useState<Pointed>();
  const [cursorDay, setCursorDay] = useState<number>();
  const [leftSide, setLeftSide] = useState(false);
  const latest = stock.close.length - 1;
  const day = Math.min(pointed?.day ?? cursorDay ?? latest, latest);

  // The place on the screen is not valid any more after these changes.
  const cursorOff = !settings.cursor;
  useEffect(() => setPointed(undefined), [stock, settings.period, settings.studies, cursorOff]);

  function point(at?: Pointed) {
    setPointed(at);
    if (at) setLeftSide(at.x > area.current!.clientWidth / 2);
  }

  return (
    <>
      <DayReadout stock={stock} day={day} />
      <div className="chart-area" ref={area}>
        <StockChart
          stock={stock}
          studies={studies}
          settings={settings}
          onPoint={point}
          onCursor={on => onChange({ set: 'cursor', to: on })}
          onCursorDay={setCursorDay}
        />
        {pointed && pointed.day <= latest && <DayPopup stock={stock} studies={studies} settings={settings} pointed={pointed} leftSide={leftSide} />}
      </div>
    </>
  );
}
