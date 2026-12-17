
import { useState, useEffect } from "react";
import { BASE_URL } from "../api.js";

export default function AllergyChecker({ token }) {

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Select an image
    function handleImage(event) {
        const file = event.target.files[0];

        if (!file) {
            return;
        }

        setImage(file);
        setResult(null);
        setError("");
    }

    // Create and clean up the image preview
    useEffect(() => {
        if (!image) {
            setPreview("");
            return;
        }

        const url = URL.createObjectURL(image);

        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [image]);

    // Send image to Java backend
    async function checkAllergies() {
        if (!image) {
            setError("Vælg først et billede.");
            return;
        }

        setLoading(true);
        setError("");
        setResult(null);

        const formData = new FormData();

        formData.append("image", image);

        try {
            const response = await fetch(`${BASE_URL}/api/allergy/check`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            });

            if (!response.ok) {
                throw new Error(
                    `Billedet kunne ikke analyseres (${response.status})`
                );
            }

            const data = await response.json();

            setResult(data);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    // Remove selected image
    function reset() {
        setImage(null);
        setResult(null);
        setError("");
    }

    return (
        <section className="allergy-checker">

            <h2>Allergi Tjek</h2>

            <p>
                Tag eller upload et billede af ingredienslisten
                for at undersøge mulige allergener.
            </p>

            <div className="actions">

                <label>
                    Tag et billede

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        capture="environment"
                        onChange={handleImage}
                        disabled={loading}
                    />
                </label>

                <label>
                    Upload et billede

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImage}
                        disabled={loading}
                    />
                </label>

            </div>

            {preview && (
                <div className="image-preview">
                    <img
                        src={preview}
                        alt="Valgt ingrediensliste"
                    />
                </div>
            )}

            <div className="actions">

                <button
                    onClick={checkAllergies}
                    disabled={!image || loading}
                >
                    {loading ? "Analyserer..." : "Tjek allergener"}
                </button>

                <button
                    onClick={reset}
                    disabled={loading}
                >
                    Ryd
                </button>

            </div>

            {error && (
                <p role="alert">{error}</p>
            )}

            {result && (
                <div className="allergy-result">

                    <h2>Analyseresultat</h2>

                    {result.containsAllergen ? (
                        <p className="allergen-warning">
                            Mulige allergener fundet!
                        </p>
                    ) : (
                        <p>
                            Ingen af de undersøgte allergener blev fundet.
                            Det betyder ikke, at produktet er sikkert.
                        </p>
                    )}

                    <h3>Fundne allergener</h3>

                    <ul>
                        {result.foundAllergens?.map(allergen => (
                            <li key={allergen}>
                                {allergen}
                            </li>
                        ))}
                    </ul>

                    <h3>Forklaring</h3>

                    <p>{result.reason}</p>

                </div>
            )}

            <p>
                Kontrollér altid den originale ingrediensliste
                og oplysninger om krydskontaminering.
            </p>

        </section>
    );
}
