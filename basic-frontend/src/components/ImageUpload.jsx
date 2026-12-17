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
            setError("Choose a JPG, PNG or WebP image up to 500 KB.");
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
        } catch { setError("Could not read the image."); }
        finally { setBusy(false); onBusy(false); }
    }
    return <div className="image-upload">
        <input aria-label="Upload picture" type="file" accept="image/jpeg,image/png,image/webp" onChange={select} disabled={busy} />
        <small>JPG, PNG or WebP, maximum 500 KB</small>
        {error && <p role="alert">{error}</p>}
        {value && <><img src={value} alt="Picture preview" /><button type="button" disabled={busy} onClick={() => onChange("")}>Remove picture</button></>}
    </div>;
}
