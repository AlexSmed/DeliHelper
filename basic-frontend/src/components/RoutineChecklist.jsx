import React, { useState } from "react";

export default function RoutineChecklist({ routine }) {
    const rows = (routine.description || "").split(/\r?\n/).flatMap((raw, id) => {
        const line = raw.trim();
        if (!line) return [];
        const heading = line.match(/^#{1,6}\s+(.+)$/);
        return [{ id, heading: !!heading, text: heading ? heading[1] : line.replace(/^(?:[-*•]|\d+[.)])\s+/, "") }];
    });
    const tasks = rows.filter(row => !row.heading);
    const [checked, setChecked] = useState({});
    const count = tasks.filter(task => checked[task.id]).length;
    return <div className="routine-checklist">
        <p>{count} / {tasks.length} udført</p>
        {tasks.length > 0 && <progress value={count} max={tasks.length} aria-label="Status for rutinen" />}
        {rows.map(row => row.heading ? <h3 key={row.id} className="routine-subtitle">{row.text}</h3> :
            <label key={row.id} className={checked[row.id] ? "task-done" : ""}>
                <input type="checkbox" checked={!!checked[row.id]} onChange={event => {
                    const done = event.target.checked;
                    setChecked(previous => ({ ...previous, [row.id]: done }));
                }} />
                <span>{row.text}</span>
            </label>)}
        {!tasks.length && <p>Ingen opgaver tilføjet.</p>}
        {tasks.length > 0 && <button type="button" onClick={() => setChecked({})}>Nulstil tjekliste</button>}
    </div>;
}
