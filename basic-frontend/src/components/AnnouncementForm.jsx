import React, { useState } from "react";

import ImageUpload from "./ImageUpload.jsx";

export default function AnnouncementForm({ page, storeId, onSave, onCancel }) {
    const bulletin = page === "Bulletins";
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [picture, setPicture] = useState("");
    const [date, setDate] = useState("");
    const [imageBusy, setImageBusy] = useState(false);
    const [saving, setSaving] = useState(false);

    async function submit(event) {
        event.preventDefault();
        if (saving || imageBusy) return;
        const body = { title: title.trim(), description, store_id: Number(storeId) };
        if (bulletin) {
            body.picture = picture;
            body.date = date || null;
        }
        setSaving(true);
        try {
            await onSave(body);
        } finally {
            setSaving(false);
        }
    }

    return (
        <form className="recipe-form" onSubmit={submit}>
            <h2>{bulletin ? "Add bulletin" : "Add routine"}</h2>
            <label>
                Title
                <input value={title} maxLength={100} required
                    onChange={event => setTitle(event.target.value)} />
            </label>
            <label>
                {bulletin ? "Description" : "Tasks (one per line)"}
                <textarea placeholder={bulletin ? "" : "Clean counter\nCheck temperatures\nRefill products"} rows="5" value={description} maxLength={10000}
                    onChange={event => setDescription(event.target.value)} />
            </label>
            {bulletin && (
                <>
                    <label>
                        Picture
                        <ImageUpload value={picture} onChange={setPicture} onBusy={setImageBusy} />
                    </label>
                    <label>
                        Date
                        <input type="date" value={date}
                            onChange={event => setDate(event.target.value)} />
                    </label>
                </>
            )}
            <div className="actions">
                <button disabled={saving || imageBusy || !title.trim()}>{saving ? "Saving..." : "Save"}</button>
                <button type="button" disabled={saving} onClick={onCancel}>Cancel</button>
            </div>
        </form>
    );
}
