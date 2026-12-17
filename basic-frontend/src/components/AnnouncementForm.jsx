import React, { useState } from "react";

import ImageUpload from "./ImageUpload.jsx";

export default function AnnouncementForm({ page, storeId, onSave, onCancel, announcement }) {
    const bulletin = page === "Bulletins";
    const [title, setTitle] = useState(announcement?.title || "");
    const [description, setDescription] = useState(announcement?.description || "");
    const [picture, setPicture] = useState(announcement?.picture || "");
    const [date, setDate] = useState(announcement?.date || "");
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
            <h2>{`${announcement ? "Edit" : "Add"} ${bulletin ? "bulletin" : "routine"}`}</h2>
            <label>
                Title
                <input value={title} maxLength={100} required
                    onChange={event => setTitle(event.target.value)} />
            </label>
            <label>
                {bulletin ? "Description" : "Tasks (one per line)"}
                <textarea placeholder={bulletin ? "" : "## 07:00 - Opening\nClean counter\nCheck temperatures\n\n## 12:00 - Midday\nRefill products"} rows="5" value={description} maxLength={10000}
                    onChange={event => setDescription(event.target.value)} />
            </label>
            {!bulletin && <small>Start a subtitle with ## followed by a space, e.g. ## 07:00 - Opening. Enter each task on its own line.</small>}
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
