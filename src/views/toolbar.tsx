import {
  events,
  bank,
  selectAll,
  selectNone,
  deleteSelected,
  addRandom,
} from '../model';

export default function Toolbar() {
  const evs = events.value;
  const sel = evs.filter(e => e.selected).length;
  const allSel = sel === evs.length && evs.length > 0;

  return (
    <div class="border border-black p-2.5 flex items-center gap-x-2.5">
      <button
        class="w-[80px] bg-white text-black border border-black rounded disabled:opacity-50"
        disabled={allSel}
        onClick={selectAll}
      >
        All
      </button>
      <button
        class="w-[80px] bg-white text-black border border-black rounded disabled:opacity-50"
        disabled={sel === 0}
        onClick={selectNone}
      >
        None
      </button>
      <button
        class="w-[80px] bg-white text-black border border-black rounded disabled:opacity-50"
        disabled={sel === 0}
        onClick={deleteSelected}
      >
        Delete
      </button>
      <button
        class="w-[80px] bg-white text-black border border-black rounded disabled:opacity-50"
        disabled={!bank.value.length || evs.length >= 10}
        onClick={addRandom}
      >
        Add
      </button>
    </div>
  );
}
