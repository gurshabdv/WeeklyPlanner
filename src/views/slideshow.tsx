import { useEffect, useRef } from 'preact/hooks';
import {
  mode,
  selectedList,
  agendaIndex,
  canPrev,
  canNext
} from '../model';

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

export default function Slideshow() {
  const list = selectedList.value;

  if (list.length === 0) {
    mode.value = 'overview';
    return null;
  }

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    containerRef.current?.focus();
  }, []);

  const ev = list[agendaIndex.value];

  const twoDigit = (n: number) => n < 10 ? '0' + n : String(n);

  return (
    <div
      ref={containerRef}
      class="p-[60px] flex flex-col items-center justify-between bg-white border border-black h-full outline-none"
      tabIndex={0}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          mode.value = 'overview';
        }
      }}
    >
      <div class="text-center">
        <div class="text-lg mb-2">{ev.description}</div>
        <div>
          {DAYS[ev.day]}, {twoDigit(ev.start)}:00 - {twoDigit(ev.end)}:00
        </div>
      </div>

      <div class="flex items-center gap-2.5">
        <button
          class="w-[128px] border border-black px-4 py-1 rounded disabled:opacity-50"
          disabled={!canPrev.value}
          onClick={() => {
            if (canPrev.value) agendaIndex.value -= 1;
          }}
        >
          Previous
        </button>
        <button
          class="w-[128px] border border-black px-4 py-1 rounded disabled:opacity-50"
          disabled={!canNext.value}
          onClick={() => {
            if (canNext.value) agendaIndex.value += 1;
          }}
        >
          Next
        </button>
      </div>
    </div>
  );
}
