import { mode, events, selectedList, agendaIndex } from '../model';

export default function StatusBar() {
  let msg = '';

  if (mode.value === 'overview') {
    const total = events.value.length;
    const sel   = events.value.filter(e => e.selected).length;
    if (total === 1) msg = '1 event';
    else if (total > 1) msg = `${total} events${sel ? ` (${sel} selected)` : ''}`;
  } else {
    const list = selectedList.value;
    if (list.length > 0) {
      msg = `Event ${agendaIndex.value + 1} of ${list.length}`;
    }
  }

  return (
    <div class={`bg-gray-300 p-2.5 ${msg ? '' : 'hidden'}`}>
      {msg}
    </div>
  );
}
