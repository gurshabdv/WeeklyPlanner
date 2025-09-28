import { mode, events, undo, redo, canUndo, canRedo } from '../model';

export default function Settings() {
  const sel      = events.value.filter(e => e.selected).length;
  const isAgenda = mode.value === 'agenda';

  return (
    <div
      class={`
        p-2 flex items-center
        ${isAgenda
          ? 'justify-end bg-blue-200'      
          : 'justify-between bg-gray-200' 
        }
      `}
    >
      {!isAgenda && (
        <span class="flex gap-x-2.5">
          <button
            class="w-[80px] bg-white text-black border border-black rounded disabled:opacity-50"
            disabled={!canUndo.value}
            onClick={undo}
          >
            Undo
          </button>
          <button
            class="w-[80px] bg-white text-black border border-black rounded disabled:opacity-50"
            disabled={!canRedo.value}
            onClick={redo}
          >
            Redo
          </button>
        </span>
      )}

      <button
        class="w-[128px] bg-white text-black border border-black rounded disabled:opacity-50"
        disabled={!isAgenda && sel === 0}
        onClick={() =>
          (mode.value = isAgenda ? 'overview' : 'agenda')
        }
      >
        {isAgenda ? 'Overview' : 'Agenda'}
      </button>
    </div>
  );
}
