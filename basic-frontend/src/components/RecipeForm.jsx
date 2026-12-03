import React, { useState } from "react";
import { fields } from "../recipeFields.js";

export default function RecipeForm({ product, storeId, onSave, onCancel }) {
    const [form, setForm] = useState(() =>
        Object.fromEntries(
            fields.map(([key]) => [key, product?.[key] ?? ""])
        )
    );

    function handleChange(key, value) {
        setForm(previous => ({
            ...previous,
            [key]: value
        }));
    }

    function handleSubmit(event) {
        event.preventDefault();

        const body = {
            ...form,
            plu: Number(form.plu),
            store_id: product?.store_id ?? storeId
        };

        onSave(body);
    }

    return (
        <form className="recipe-form" onSubmit={handleSubmit}>
            <h2>{product ? "Edit recipe" : "Add recipe"}</h2>

            {fields.map(([key, label]) => {
                const isTextarea = [
                    "ingredients",
                    "recipe",
                    "allergies"
                ].includes(key);

                return (
                    <label key={key}>
                        {label}

                        {isTextarea ? (
                            <textarea
                                rows="4"
                                value={form[key]}
                                onChange={event =>
                                    handleChange(key, event.target.value)
                                }
                            />
                        ) : (
                            <input
                                type={key === "plu" ? "number" : "text"}
                                value={form[key]}
                                onChange={event =>
                                    handleChange(key, event.target.value)
                                }
                            />
                        )}
                    </label>
                );
            })}

            <div className="actions">
                <button>Save</button>

                <button type="button" onClick={onCancel}>
                    Cancel
                </button>
            </div>
        </form>
    );
}
