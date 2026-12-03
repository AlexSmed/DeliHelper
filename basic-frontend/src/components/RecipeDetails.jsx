import React from "react";
import { fields } from "../recipeFields.js";

export default function RecipeDetails({ product, admin, onBack, onEdit, onDelete }) {
    return (
        <section className="recipe-details">
            <button onClick={onBack}>Back</button>

            <h2>{product.name}</h2>

            {product.picture && (
                <img
                    src={product.picture}
                    alt={product.name}
                />
            )}

            <dl>
                {fields
                    .filter(([key]) => !["name", "picture"].includes(key))
                    .map(([key, label]) => (
                        <React.Fragment key={key}>
                            <dt>{label}</dt>
                            <dd>{product[key] ?? ""}</dd>
                        </React.Fragment>
                    ))}
            </dl>

            {admin && (
                <div className="actions">
                    <button onClick={onEdit}>Edit</button>
                    <button onClick={onDelete}>Delete</button>
                </div>
            )}
        </section>
    );
}
