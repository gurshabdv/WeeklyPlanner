import { useRef, useEffect } from 'preact/hooks';
import { events, toggleSelect, editing, updateEvent } from '../model';
import type { EventItem } from '../model';

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

type DragState = {
  ev: EventItem;
  origDay: number;
  origStart: number;
  origEnd: number;
  startX: number;
  startY: number;
  el: HTMLElement;
};

export default function Grid() {
  const evs = events.value;
  const bodyRef = useRef<HTMLDivElement>(null);

  const dragRef = useRef<DragState | null>(null);

  useEffect(() => {
    function onMove(e: PointerEvent) {
      const ds = dragRef.current;
      if (!ds) return;
      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      ds.el.style.transform = `translate(${dx}px,${dy}px)`;
    }

    function onUp(e: PointerEvent) {
      const ds = dragRef.current;
      if (ds) {
        const br = bodyRef.current!.getBoundingClientRect();
        const { ev, origDay, origStart, origEnd, startX, startY, el } = ds;

        const colW = br.width / 7;
        let newDay = origDay + Math.round((e.clientX - startX) / colW);
        newDay = Math.max(0, Math.min(6, newDay));

        const pixelStart = origStart * (br.height / 24);
        let pct = (pixelStart + (e.clientY - startY)) / br.height;
        pct = Math.max(0, Math.min(1, pct));
        let newStart = Math.round(pct * 24);
        const dur = origEnd - origStart;
        let newEnd = newStart + dur;
        if (newEnd > 24) { newEnd = 24; newStart = 24 - dur; }

        el.style.transform = '';
        el.style.zIndex    = '';

        updateEvent(ev, { 
          description: ev.description, 
          day: newDay, start: newStart, end: newEnd 
        });
      }
      dragRef.current = null;
    }

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup',   onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup',   onUp);
    };
  }, []);

  return (
    <div class="flex flex-col flex-1 overflow-hidden border border-black">
      <div class="flex border-b border-black">
        {DAYS.map(d => <div class="flex-1 text-sm text-center py-2">{d}</div>)}
      </div>
      <div ref={bodyRef} class="flex flex-1">
        {DAYS.map((_, i) => (
          <div
            class="flex-1 relative border-l border-gray-300"
            style={{
              backgroundImage: 'linear-gradient(to bottom, lightgray 1px, transparent 1px)',
              backgroundSize:   '100% calc(100% / 24)',
              backgroundPosition: '0 -1px',
              backgroundRepeat: 'repeat',
            }}
          >
            {evs.filter(e => e.day===i).map(ev => {
              const top   = (ev.start/24)*100;
              const span  = ((ev.end-ev.start)/24)*100;
              const min   = (1.25/24)*100;
              return (
                <div
                  class="absolute bg-blue-200 border border-black mb-0.5 overflow-hidden cursor-move"
                  style={{
                    top:    `${top}%`,
                    height: `max(${span}% - 2px, ${min}%)`,
                    left:   '0', right: '0'
                  }}
                  onDblClick={() => editing.value = ev}
                  onPointerDown={e => {
                    if ((e.target as HTMLElement).tagName === 'INPUT') return;
                    const el = e.currentTarget as HTMLElement;
                    dragRef.current = {
                      ev,
                      origDay:   ev.day,
                      origStart: ev.start,
                      origEnd:   ev.end,
                      startX:    e.clientX,
                      startY:    e.clientY,
                      el
                    };
                    el.style.zIndex = '10';
                    // used set pointer capture for drag and drop so that when i start drag and drop on one element it continues to get all the pointer up and pointer move events
                    el.setPointerCapture(e.pointerId);
                  }}
                >
                  <input
                    type="checkbox"
                    class="mt-1 ml-1 mr-1 size-3"
                    checked={ev.selected}
                    onChange={() => toggleSelect(ev)}
                  />
                  <span class="text-sm truncate" style="margin-left:2px; margin-top:0.125rem">
                    {ev.description}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
