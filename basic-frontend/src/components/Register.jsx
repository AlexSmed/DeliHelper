import React, { useState } from "react";
import { request } from "../api.js";

export default function Register({ onBack, onCreated }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [storeId, setStoreId] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function submit(event) {
        event.preventDefault();
        setError("");
        const id = Number(storeId);
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            setError("Indtast et gyldigt butiks-ID");
            return;
        }
        setLoading(true);
        try {
            await request("/api/auth/register", null, "POST", {
                username, password, store_id: id
            });
            onCreated();
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="login-card">
            <div className="brand-mark">D</div>
            <h1>DeliHelper</h1>
            <h2>Opret konto</h2>
            <form onSubmit={submit}>
                <label>Brugernavn<input autoComplete="username" required maxLength={100} value={username} onChange={e => setUsername(e.target.value)} /></label>
                <label>Adgangskode<input type="password" autoComplete="new-password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} /></label>
                <label>Butiks-ID<input type="number" min="1" max="2147483647" step="1" required value={storeId} onChange={e => setStoreId(e.target.value)} /></label>
                <button disabled={loading}>{loading ? "Opretter..." : "Opret konto"}</button>
            </form>
            {error && <p role="alert">{error}</p>}
            <button type="button" disabled={loading} onClick={onBack}>Tilbage til login</button>
        </main>
    );
}
