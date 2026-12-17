export default function ProductCategorySidebar({
    products,
    selectedCategory,
    setSelectedCategory
}) {
    const categories = [...new Set(
        products.map(product => product.category).filter(Boolean)
    )].sort();

    return (
        <aside className="category-sidebar">
            <h3>Opskriftskategorier</h3>

            <button
                className={selectedCategory === "" ? "selected" : ""}
                onClick={() => setSelectedCategory("")}
            >
                Alle opskrifter
            </button>

            {categories.map(category => (
                <button
                    key={category}
                    className={
                        selectedCategory === category ? "selected" : ""
                    }
                    onClick={() => setSelectedCategory(category)}
                >
                    {category}
                </button>
            ))}
        </aside>
    );
}