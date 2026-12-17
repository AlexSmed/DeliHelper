
import React from "react";

import RoutineChecklist from "./RoutineChecklist.jsx";

export default function ItemList({
    items,
    page,
    search,
    selectedCategory = "",
    onSelect,
    onEditRoutine
}) {
    const filteredItems = items.filter(item => {

        const searchableText = [
            item.name,
            item.title,
            item.category,
            item.plu,
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(
            search.toLowerCase()
        );

        const matchesCategory =
            page !== "Recipes" ||
            selectedCategory === "" ||
            item.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    if (filteredItems.length === 0) {
        return <p>{page === "Recipes" ? "Ingen opskrifter fundet." : page === "Routines" ? "Ingen rutiner fundet." : "Ingen opslag fundet."}</p>;
    }

    return (
        <div className={page === "Recipes" ? "products-grid" : "info-grid"}>

            {filteredItems.map(item => (
                <article
                    key={item.id}
                    className={page === "Recipes" ? "product-card" : "info-card"}
                >

                    {page === "Recipes" ? (
                        <>
                            <div className="product-visual">
                                {item.picture ? (
                                    <img
                                        src={item.picture}
                                        alt={item.name}
                                    />
                                ) : (
                                    <span aria-hidden="true">🥗</span>
                                )}
                            </div>

                            <div className="product-info">
                                <span className="product-category">
                                    {item.category}
                                </span>

                                <h2>{item.name}</h2>

                                <p>PLU: {item.plu}</p>

                                <p>Ingredienser: {item.ingredients}</p>

                                <div className="product-footer">
                                    <strong>{item.price}</strong>

                                    <button onClick={() => onSelect(item)}>
                                        Se opskrift ↗
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            {item.picture && (
                                <img
                                    className="info-image"
                                    src={item.picture}
                                    alt={item.title}
                                />
                            )}

                            <div className="info-heading">
                                <span
                                    className="round-icon"
                                    aria-hidden="true"
                                >
                                    {page === "Routines" ? "☷" : "▤"}
                                </span>

                                <h2>{item.title || item.name}</h2>
                            </div>

                            {page === "Routines" ? <RoutineChecklist key={`${item.id}:${item.description}`} routine={item} /> : <p>{item.description}</p>}

                            {page === "Routines" && onEditRoutine && (
                                <button type="button" onClick={() => onEditRoutine(item)}>Rediger rutine</button>
                            )}

                            {page === "Bulletins" && (
                                <small>{item.date}</small>
                            )}
                        </>
                    )}

                </article>
            ))}

        </div>
    );
}
