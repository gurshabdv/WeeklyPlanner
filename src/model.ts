import { signal, computed } from '@preact/signals';

export interface EventItem {
  description: string;
  selected:    boolean;
  day:         number; 
  start:       number;
  end:         number;
}

export const eventBank: EventItem[] = [
  { description: "laundry",             selected: false, day: 0, start: 15, end: 16 },
  { description: "gym",                 selected: false, day: 6, start:  8, end: 11 },
  { description: "dentist appointment", selected: false, day: 2, start: 11, end: 12 },
  { description: "get groceries",       selected: false, day: 0, start: 13, end: 15 },
  { description: "meal prep",           selected: false, day: 0, start: 19, end: 22 },
  { description: "walk the dog",        selected: false, day: 1, start:  7, end:  8 },
  { description: "visit post office",   selected: false, day: 4, start:  9, end: 10 },
  { description: "clean the kitchen",   selected: false, day: 6, start: 14, end: 15 },
  { description: "cs349 lecture 1",     selected: false, day: 1, start: 13, end: 15 },
  { description: "cs349 lecture 2",     selected: false, day: 3, start: 13, end: 15 },
  { description: "project meeting",     selected: false, day: 5, start: 12, end: 15 },
  { description: "yoga class",          selected: false, day: 4, start: 19, end: 22 },
  { description: "brunch",              selected: false, day: 0, start: 10, end: 14 },
  { description: "breakfast",           selected: false, day: 1, start:  6, end:  7 },
  { description: "breakfast",           selected: false, day: 2, start:  6, end:  7 },
  { description: "breakfast",           selected: false, day: 3, start:  6, end:  7 },
  { description: "breakfast",           selected: false, day: 4, start:  6, end:  7 },
  { description: "breakfast",           selected: false, day: 5, start:  6, end:  7 },
  { description: "studying",            selected: false, day: 1, start:  9, end: 12 },
  { description: "studying",            selected: false, day: 2, start:  9, end: 12 },
  { description: "studying",            selected: false, day: 3, start:  9, end: 12 },
  { description: "studying",            selected: false, day: 4, start:  9, end: 12 },
  { description: "studying",            selected: false, day: 5, start:  9, end: 12 },
  { description: "volunteering",        selected: false, day: 2, start: 17, end: 21 },
  { description: "tutoring",            selected: false, day: 4, start: 17, end: 21 },
  { description: "golf",                selected: false, day: 5, start: 16, end: 20 },
  { description: "dinner with friends", selected: false, day: 3, start: 18, end: 21 },
];

export const events  = signal<EventItem[]>([]);
export const bank    = signal<EventItem[]>([...eventBank]);
export const mode    = signal<'overview'|'agenda'>('overview');
export const editing = signal<EventItem|null>(null);


type Cmd = { undo: () => void; redo: () => void };
const undoStack = signal<Cmd[]>([]);
const redoStack = signal<Cmd[]>([]);

export const canUndo = computed(() => undoStack.value.length > 0);
export const canRedo = computed(() => redoStack.value.length > 0);

export const selectedList = computed(() =>
  events.value
    .filter(e => e.selected)
    .sort((a,b) => a.day - b.day || a.start - b.start)
);

export const agendaIndex = signal(0);

export const canPrev  = computed(() => agendaIndex.value > 0);
export const canNext  = computed(() =>
  agendaIndex.value < selectedList.value.length - 1
);

selectedList.subscribe(() => {
  agendaIndex.value = 0;
});

function record(doFn: () => void, undoFn: () => void) {
  doFn();
  undoStack.value = [...undoStack.value, { undo: undoFn, redo: doFn }];
  redoStack.value = [];
}

export function undo() {
  if (!canUndo.value) return;
  const stack = undoStack.value;
  const cmd = stack[stack.length - 1];
  undoStack.value = stack.slice(0, -1);
  cmd.undo();
  redoStack.value = [...redoStack.value, cmd];
}

export function redo() {
  if (!canRedo.value) return;
  const stack = redoStack.value;
  const cmd = stack[stack.length - 1];
  redoStack.value = stack.slice(0, -1);
  cmd.redo();
  undoStack.value = [...undoStack.value, cmd];
}

export function initRandom(n: number) {
  const count = Math.min(n, bank.value.length);
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * bank.value.length);
    const ev = bank.value.splice(idx, 1)[0];
    events.value = [...events.value, ev];
  }
}

export function toggleSelect(ev: EventItem) {
  const prev = ev.selected;
  record(
    () => { ev.selected = !prev; events.value = [...events.value]; },
    () => { ev.selected = prev;  events.value = [...events.value]; }
  );
}

export function selectAll() {
  events.value.forEach(e => e.selected = true);
  events.value = [...events.value];
}

export function selectNone() {
  events.value.forEach(e => e.selected = false);
  events.value = [...events.value];
}

export function deleteSelected() {
  const removed   = events.value.filter(e => e.selected);
  const beforeEv  = [...events.value];
  const beforeBank= [...bank.value];

  record(
    () => {
      bank.value   = [...bank.value, ...removed.map(e => ({ ...e, selected: false }))];
      events.value = events.value.filter(e => !e.selected);
    },
    () => {
      events.value = beforeEv;
      bank.value   = beforeBank;
    }
  );
}

export function addRandom() {
  const candidates = bank.value.filter(b =>
    !events.value.some(e =>
      e.description === b.description &&
      e.day         === b.day &&
      e.start       === b.start &&
      e.end         === b.end
    )
  );
  if (!candidates.length || events.value.length >= 10) return;

  const beforeEv   = [...events.value];
  const beforeBank = [...bank.value];

  record(
    () => {
      const idx = Math.floor(Math.random() * candidates.length);
      const pick = candidates[idx];
      const bankIdx = bank.value.indexOf(pick);
      const ev = bank.value.splice(bankIdx, 1)[0];
      events.value = [...events.value, ev];
    },
    () => {
      events.value = beforeEv;
      bank.value   = beforeBank;
    }
  );
}

export function updateEvent(
  original: EventItem,
  updated: Partial<Pick<EventItem, 'description' | 'day' | 'start' | 'end'>>
) {
  const before = { ...original };

  record(
    () => {
      Object.assign(original, updated);
      events.value = [...events.value];
      editing.value = null;
    },
    () => {
      Object.assign(original, before);
      events.value = [...events.value];
    }
  );
}
