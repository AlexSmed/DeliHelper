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
            <h2>{`${announcement ? "Rediger" : "Tilføj"} ${bulletin ? "opslag" : "rutine"}`}</h2>
            <label>
                Titel
                <input value={title} maxLength={100} required
                    onChange={event => setTitle(event.target.value)} />
            </label>
            <label>
                {bulletin ? "Beskrivelse" : "Opgaver (én pr. linje)"}
                <textarea placeholder={bulletin ? "" : "## 07:00 - Åbning\nRengør disken\nKontrollér temperaturer\n\n## 12:00 - Middag\nFyld varer op"} rows="5" value={description} maxLength={10000}
                    onChange={event => setDescription(event.target.value)} />
            </label>
            {!bulletin && <small>Start en underoverskrift med ## efterfulgt af et mellemrum, f.eks. ## 07:00 - Åbning. Skriv hver opgave på sin egen linje.</small>}
            {bulletin && (
                <>
                    <label>
                        Billede
                        <ImageUpload value={picture} onChange={setPicture} onBusy={setImageBusy} />
                    </label>
                    <label>
                        Dato
                        <input type="date" value={date}
                            onChange={event => setDate(event.target.value)} />
                    </label>
                </>
            )}
            <div className="actions">
                <button disabled={saving || imageBusy || !title.trim()}>{saving ? "Gemmer..." : "Gem"}</button>
                <button type="button" disabled={saving} onClick={onCancel}>Annuller</button>
            </div>
        </form>
    );
}
