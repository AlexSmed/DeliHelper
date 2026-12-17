import React, { useState } from "react";

export default function RoutineChecklist({ routine }) {
    const tasks = (routine.description || "").split(/\r?\n/).map(line => line.trim().replace(/^(?:[-*•]|\d+[.)])\s+/, "")).filter(Boolean);
    const [checked, setChecked] = useState({});
    const count = tasks.filter((_, i) => checked[i]).length;
    if (!tasks.length) return <p>No tasks added.</p>;
    return <div className="routine-checklist">
        <p>{count} / {tasks.length} completed</p>
        <progress value={count} max={tasks.length} aria-label="Routine progress" />
        {tasks.map((task, i) => <label key={i} className={checked[i] ? "task-done" : ""}>
            <input type="checkbox" checked={!!checked[i]} onChange={event => {
                const done = event.target.checked;
                setChecked(previous => ({ ...previous, [i]: done }));
            }} />
            <span>{task}</span>
        </label>)}
        <button type="button" onClick={() => setChecked({})}>Reset checklist</button>
    </div>;
}
