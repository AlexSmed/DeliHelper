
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
            setError("Please select an image first.");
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
                    `Failed to analyze image (${response.status})`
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

            <h2>Allergy Checker</h2>

            <p>
                Take or upload a picture of the ingredient label
                to check for potential allergens.
            </p>

            <div className="actions">

                <label>
                    Take a picture

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        capture="environment"
                        onChange={handleImage}
                        disabled={loading}
                    />
                </label>

                <label>
                    Upload a picture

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
                        alt="Selected ingredient label"
                    />
                </div>
            )}

            <div className="actions">

                <button
                    onClick={checkAllergies}
                    disabled={!image || loading}
                >
                    {loading ? "Analyzing..." : "Check allergens"}
                </button>

                <button
                    onClick={reset}
                    disabled={loading}
                >
                    Clear
                </button>

            </div>

            {error && (
                <p role="alert">{error}</p>
            )}

            {result && (
                <div className="allergy-result">

                    <h2>Analysis result</h2>

                    {result.containsAllergen ? (
                        <p className="allergen-warning">
                            Potential allergens detected!
                        </p>
                    ) : (
                        <p>
                            No targeted allergens identified.
                            This does not mean the product is safe.
                        </p>
                    )}

                    <h3>Found allergens</h3>

                    <ul>
                        {result.foundAllergens?.map(allergen => (
                            <li key={allergen}>
                                {allergen}
                            </li>
                        ))}
                    </ul>

                    <h3>Explanation</h3>

                    <p>{result.reason}</p>

                </div>
            )}

            <p>
                Always verify the original ingredient label
                and cross-contamination information.
            </p>

        </section>
    );
}