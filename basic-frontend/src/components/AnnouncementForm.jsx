import React, { useState } from "react";

export default function AnnouncementForm({ page, storeId, onSave, onCancel }) {
    const bulletin = page === "Bulletins";
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [picture, setPicture] = useState("");
    const [date, setDate] = useState("");
    const [saving, setSaving] = useState(false);

    async function submit(event) {
        event.preventDefault();
        if (saving) return;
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
                Description
                <textarea rows="5" value={description} maxLength={10000}
                    onChange={event => setDescription(event.target.value)} />
            </label>
            {bulletin && (
                <>
                    <label>
                        Picture URL
                        <input value={picture} maxLength={300}
                            onChange={event => setPicture(event.target.value)} />
                    </label>
                    <label>
                        Date
                        <input type="date" value={date}
                            onChange={event => setDate(event.target.value)} />
                    </label>
                </>
            )}
            <div className="actions">
                <button disabled={saving || !title.trim()}>{saving ? "Saving..." : "Save"}</button>
                <button type="button" disabled={saving} onClick={onCancel}>Cancel</button>
            </div>
        </form>
    );
}
