import React, { useState } from "react";
import { request } from "../api.js";

export default function Login({ onLogin }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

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

    return (
        <main className="login-card">
            <div className="brand-mark">D</div>
            <h1>DeliHelper</h1>
            <h2>Login</h2>

            <form onSubmit={submit}>
                <label>
                    Username
                    <input
                        value={username}
                        onChange={event => setUsername(event.target.value)}
                        required
                    />
                </label>

                <label>
                    Password
                    <input
                        type="password"
                        value={password}
                        onChange={event => setPassword(event.target.value)}
                        required
                    />
                </label>

                <button>Login</button>
            </form>

            {error && <p role="alert">{error}</p>}
        </main>
    );
}
