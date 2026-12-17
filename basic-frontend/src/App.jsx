
import React, { useState, useEffect } from "react";
import { request, claims } from "./api.js";

import Login from "./components/Login.jsx";
import Header from "./components/Header.jsx";
import RecipeForm from "./components/RecipeForm.jsx";
import AnnouncementForm from "./components/AnnouncementForm.jsx";
import RecipeDetails from "./components/RecipeDetails.jsx";
import ItemList from "./components/ItemList.jsx";
import AllergyChecker from "./components/AllergyChecker.jsx";
import ProductCategorySidebar from "./components/ProductCategorySidebar.jsx";


const pageLabels = { Recipes: "Opskrifter", Routines: "Rutiner", Bulletins: "Opslagstavle", "Allergy Checker": "Allergi Tjek" };

// Main application
export default function App() {

    // Authentication
    const [token, setToken] = useState(
        () => sessionStorage.getItem("token") || ""
    );

    const user = claims(token);
    const admin = user?.roles?.includes("ADMIN");


    // Application state
    const [page, setPage] = useState("Recipes");
    const [items, setItems] = useState([]);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selected, setSelected] = useState(null);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    // Determine the API endpoint
    let path = "/api/products";

    if (page === "Routines") {
        path = "/api/routines";
    } else if (page === "Bulletins") {
        path = "/api/bulletins";
    }


    // Authentication functions
    function login(newToken) {
        sessionStorage.setItem("token", newToken);
        setToken(newToken);
    }

    function logout() {
        sessionStorage.removeItem("token");

        setToken("");
        setItems([]);
        setSearch("");
        setSelectedCategory("");
        setSelected(null);
        setEditing(false);
        setError("");
    }


    // Fetch data from the backend
    async function load() {
        setLoading(true);
        setError("");

        try {
            const data = await request(path, token);
            setItems(data);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (user && page !== "Allergy Checker") {
            load();
        }
    }, [token, page]);


    // Navigation
    function navigate(newPage) {
        if (newPage === page) {
            return;
        }

        setPage(newPage);
        setItems([]);
        setSearch("");
        setSelectedCategory("");
        setSelected(null);
        setEditing(false);
        setError("");
    }


    // Create or update a recipe
    async function save(body) {
        setError("");

        try {
            if (selected) {
                await request(
                    `/api/products/${selected.id}`,
                    token,
                    "PUT",
                    body
                );
            } else {
                await request(
                    "/api/products",
                    token,
                    "POST",
                    body
                );
            }

            setEditing(false);
            setSelected(null);

            await load();

        } catch (error) {
            setError(error.message);
        }
    }


    // Create a routine or bulletin
    async function saveAnnouncement(body) {
        setError("");

        try {
            if (
                user.store_id == null ||
                !Number.isInteger(body.store_id)
            ) {
                throw new Error(
                    "Butiks-ID mangler. Log ind igen."
                );
            }

            const endpoint = page === "Routines"
                ? "/api/routines"
                : "/api/bulletins";

            await request(selected ? `${endpoint}/${selected.id}` : endpoint, token, selected ? "PUT" : "POST", body);
            setSelected(null);

            setEditing(false);

            await load();

        } catch (error) {
            setError(error.message);
        }
    }


    // Delete a recipe
    async function remove() {
        if (!window.confirm("Vil du slette denne opskrift?")) {
            return;
        }

        setError("");

        try {
            await request(
                `/api/products/${selected.id}`,
                token,
                "DELETE"
            );

            setSelected(null);

            await load();

        } catch (error) {
            setError(error.message);
        }
    }


    // Show login if the user is not authenticated
    if (!user) {
        return <Login onLogin={login} />;
    }


    // Determine which content to display
    function renderContent() {

        // Allergy Checker
        if (page === "Allergy Checker") {
            return <AllergyChecker token={token} />;
        }


        // Tilføj rutine or bulletin
        if (editing && page !== "Recipes") {
            return (
                <AnnouncementForm
                    key={`${page}:${selected?.id ?? "new"}`}
                    announcement={selected}
                    page={page}
                    storeId={user.store_id}
                    onSave={saveAnnouncement}
                    onCancel={() => { setEditing(false); setSelected(null); }}
                />
            );
        }


        // Add or edit recipe
        if (editing) {
            return (
                <RecipeForm
                    product={selected}
                    storeId={user.store_id}
                    onSave={save}
                    onCancel={() => setEditing(false)}
                />
            );
        }


        // View recipe details
        if (selected && page === "Recipes") {
            return (
                <RecipeDetails
                    product={selected}
                    admin={admin}
                    onBack={() => setSelected(null)}
                    onEdit={() => setEditing(true)}
                    onDelete={remove}
                />
            );
        }


        // Determine the add button text
        let addButtonText = "Tilføj opskrift";

        if (page === "Routines") {
            addButtonText = "Tilføj rutine";
        } else if (page === "Bulletins") {
            addButtonText = "Tilføj opslag";
        }


        // Display products, routines or bulletins
        return (
            <>
                {/* Search and action buttons */}
                <div className="actions">

                    <input
                        aria-label="Søg"
                        placeholder={`Søg i ${pageLabels[page].toLowerCase()}`}
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />

                    {admin && (
                        <button onClick={() => { setSelected(null); setEditing(true); }}>
                            {addButtonText}
                        </button>
                    )}

                    <button onClick={load}>
                        Opdater
                    </button>

                </div>


                {/* Category sidebar and item list */}
                <div className="recipe-layout">

                    {/* Product categories */}
                    {page === "Recipes" && (
                        <ProductCategorySidebar
                            products={items}
                            selectedCategory={selectedCategory}
                            setSelectedCategory={setSelectedCategory}
                        />
                    )}


                    {/* Display filtered items */}
                    <div className="recipe-content">

                        {!loading && (
                            <ItemList
                                items={items}
                                page={page}
                                search={search}
                                selectedCategory={selectedCategory}
                                onSelect={setSelected}
                                onEditRoutine={admin ? item => { setSelected(item); setEditing(true); } : undefined}
                            />
                        )}

                    </div>

                </div>
            </>
        );
    }


    // Render the application
    return (
        <div className="app-shell">

            <Header
                page={page}
                username={user.username}
                onNavigate={navigate}
                onLogout={logout}
            />

            <div className="workspace">

                <header className="topbar">

                    <div>
                        <p className="eyebrow">
                            DELIKATESSENS ARBEJDSOMRÅDE
                        </p>

                        <h1>{pageLabels[page]}</h1>
                    </div>

                    <div className="avatar">
                        {user.username?.slice(0, 2).toUpperCase()}
                    </div>

                </header>


                <main className="dashboard">

                    {error && (
                        <p role="alert">{error}</p>
                    )}

                    {loading && (
                        <p>Indlæser...</p>
                    )}

                    {renderContent()}

                </main>

            </div>

        </div>
    );
}
