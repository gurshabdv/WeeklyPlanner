import { useState, useEffect } from 'preact/hooks';
import type { JSX } from 'preact';
import { editing, updateEvent } from '../model';

export default function EditPanel() {
    const ev = editing.value;
    if (!ev) return null;

    const [desc, setDesc] = useState('');
    const [day, setDay] = useState('');
    const [start, setStart] = useState('');
    const [end, setEnd] = useState('');
    const [descTouched, setTouched] = useState(false);

    useEffect(() => {
        const unsub = editing.subscribe(e => {
            if (e) {
            setDesc(e.description );
            setDay(e.day.toString() );
            setStart(e.start.toString() );
            setEnd(e.end.toString() );
            setTouched(false);
            }
        });
        return unsub;
    }, []);

    const descValid = () => desc.trim().length > 0 && !desc.startsWith(' ');

    const timesValid = () => {
        const s = Number(start), e = Number(end);
        return (
            !isNaN(s) && !isNaN(e) &&
            s >= 0 && s <= 23 &&
            e >= 1 && e <= 24 &&
            e > s
        );
    };

    const formValid = descValid() && timesValid();

    const onSave = () => {
        if (!formValid) return;
        updateEvent(ev, {
            description: desc.trim(),
            day: Number(day),
            start: Number(start),
            end: Number(end),
        });
    };

    const onCancel = () => {
        editing.value = null;
    };

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    return (
    <div
        class="fixed inset-0 bg-gray-800/50 flex items-center justify-center p-[60px]"
        onClick={e => { if (e.target === e.currentTarget) onCancel(); }}
    >
        <div
            class="bg-gray-100 p-[30px] flex flex-col gap-2.5"
            onClick={e => e.stopPropagation()}
        >
        <div class="flex items-center gap-2.5">
            <label class="w-[80px] text-right">Description</label>
            <input
            type="text"
            placeholder="Enter event description"
            value={desc}
            // Was originally getting a type error on "e" but was fixed when I added "JSX.TargetedEvent<HTMLInputElement>" which is the reason for that type
            onInput={(e: JSX.TargetedEvent<HTMLInputElement>) =>
                setDesc(e.currentTarget.value)
            }
            onBlur={() => setTouched(true)}
            class={`
                flex-1 px-2 py-1 border
                ${descTouched && !descValid()
                ? 'border-red-500 text-red-500'
                : 'border-gray-300 text-black'
                }
            `}
            />
        </div>

        <div class="flex items-center gap-2.5">
            <label class="w-[80px] text-right">Day of Week</label>
            <select
            class="flex-1 border border-gray-300 px-2 py-1"
            value={day}
            onChange={(e: JSX.TargetedEvent<HTMLSelectElement>) =>
                setDay(e.currentTarget.value)
            }
            >
            {['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
                .map((d,i) => <option value={i.toString()}>{d}</option>)}
            </select>
        </div>

        <div class="flex items-center gap-2.5">
            <label class="w-[80px] text-right">Start Time</label>
            <input
            class="flex-1 border border-gray-300 px-2 py-1"
            type="number"
            min="0"
            max="23"
            value={start}
            onInput={(e: JSX.TargetedEvent<HTMLInputElement>) => {
                let v = Number(e.currentTarget.value);
                if (isNaN(v)) v = 0;
                setStart(String(Math.max(0, Math.min(23, v))));
            }}
            />
        </div>

        <div class="flex items-center gap-2.5">
            <label class="w-[80px] text-right">End Time</label>
            <input
            class="flex-1 border border-gray-300 px-2 py-1"
            type="number"
            min="1"
            max="24"
            value={end}
            onInput={(e: JSX.TargetedEvent<HTMLInputElement>) => {
                let v = Number(e.currentTarget.value);
                if (isNaN(v)) v = 1;
                setEnd(String(Math.max(1, Math.min(24, v))));
            }}
            />
        </div>

        <div class="flex justify-end gap-2.5 mt-2.5">
            <button
                class="px-4 py-1 bg-blue-500 text-black rounded disabled:opacity-50"
                disabled={!formValid}
                onClick={onSave}
            >
            Save
            </button>
            <button
                class="px-4 py-1 border border-gray-400 rounded"
                onClick={onCancel}
            >
            Cancel
            </button>
        </div>
        </div>
    </div>
    );
}
