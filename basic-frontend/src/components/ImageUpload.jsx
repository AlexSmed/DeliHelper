import React, { useState } from "react";

export default function ImageUpload({ value, onChange, onBusy }) {
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    async function select(event) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        setError("");
        if (! ["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 500000) {
            setError("Vælg et JPG-, PNG- eller WebP-billede på højst 500 KB.");
            return;
        }
        setBusy(true); onBusy(true);
        try {
            const data = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
            onChange(data);
        } catch { setError("Billedet kunne ikke læses."); }
        finally { setBusy(false); onBusy(false); }
    }
    return <div className="image-upload">
        <input aria-label="Upload billede" type="file" accept="image/jpeg,image/png,image/webp" onChange={select} disabled={busy} />
        <small>JPG, PNG eller WebP, højst 500 KB</small>
        {error && <p role="alert">{error}</p>}
        {value && <><img src={value} alt="Forhåndsvisning af billede" /><button type="button" disabled={busy} onClick={() => onChange("")}>Fjern billede</button></>}
    </div>;
}
