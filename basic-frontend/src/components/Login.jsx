import React, { useState } from "react";
import Register from "./Register.jsx";
import { request } from "../api.js";

export default function Login({ onLogin }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const [registering, setRegistering] = useState(false);
    const [success, setSuccess] = useState("");

    async function submit(event) {
        event.preventDefault();

        try {
            const data = await request(
                "/api/auth/login",
                null,
                "POST",
                { username, password }
            );

            onLogin(data.token);
        } catch (error) {
            setError(error.message);
        }
    }

    if (registering) return <Register onBack={() => setRegistering(false)} onCreated={() => { setRegistering(false); setError(""); setSuccess("Kontoen er oprettet. Du kan nu logge ind."); }} />;

    return (
        <main className="login-card">
            <div className="brand-mark">D</div>
            <h1>DeliHelper</h1>
            <h2>Log ind</h2>

            <form onSubmit={submit}>
                <label>
                    Brugernavn
                    <input
                        value={username}
                        onChange={event => setUsername(event.target.value)}
                        required
                    />
                </label>

                <label>
                    Adgangskode
                    <input
                        type="password"
                        value={password}
                        onChange={event => setPassword(event.target.value)}
                        required
                    />
                </label>

                <button>Log ind</button>
            </form>

            <button type="button" onClick={() => { setSuccess(""); setRegistering(true); }}>Opret konto</button>
            {success && <p role="status">{success}</p>}
            {error && <p role="alert">{error}</p>}
        </main>
    );
}
