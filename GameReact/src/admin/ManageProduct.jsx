import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BASE_URL from "../config";
import api from "../services/api";
import "./Admin.css";

const CATEGORIES = [
    "CPU",
    "GPU",
    "RAM",
    "Motherboard",
    "Storage",
    "PSU",
    "Cabinet",
    "Monitor",
    "Gadgets"
];

function ManageProducts() {

    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");

    const fetchProducts = async () => {
        try {
            const result = await api.get("/product");
            setProducts(result.data);
        } catch (error) {
            console.log(error);
            alert("Unable to fetch products");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const deleteProduct = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/product/${id}`);

            setProducts(prev =>
                prev.filter(item => item._id !== id)
            );

            alert("Product deleted successfully");

        } catch (error) {
            console.log(error);
            alert("Unable to delete product");
        }
    };

    const filteredProducts = products.filter(item => {

        const matchesSearch =
            item.name.toLowerCase().includes(search.toLowerCase()) ||
            item.brand.toLowerCase().includes(search.toLowerCase());

        const matchesCategory =
            category === "All" || item.category === category;

        return matchesSearch && matchesCategory;
    });

    if (loading) {
        return <h2 className="admin-loading">Loading products...</h2>;
    }

    return (

        <div className="manage-products-page">

            <header className="manage-products-header">

                <div>
                    <p>GAMEZONE ADMINISTRATION</p>
                    <h1>Manage Products</h1>
                    <span>View and manage your hardware inventory.</span>
                </div>

                <button
                    onClick={() => navigate("/admin/add-product")}
                >
                    + ADD PRODUCT
                </button>

            </header>

            <section className="manage-products-stats">

                <div>
                    <span>Total Products</span>
                    <h2>{products.length}</h2>
                </div>

                <div>
                    <span>Available Products</span>
                    <h2>
                        {products.filter(item => item.stock > 0).length}
                    </h2>
                </div>

                <div>
                    <span>Out of Stock</span>
                    <h2>
                        {products.filter(item => item.stock === 0).length}
                    </h2>
                </div>

            </section>

            <section className="manage-products-content">

                <div className="manage-products-filters">

                    <input
                        type="text"
                        placeholder="Search product or brand..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        <option value="All">All Categories</option>

                        {CATEGORIES.map(item => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}

                    </select>

                </div>

                {filteredProducts.length === 0 ? (

                    <div className="manage-empty">
                        <h2>NO PRODUCTS FOUND</h2>
                        <p>Try changing your search or category filter.</p>
                    </div>

                ) : (

                    <div className="manage-table-wrapper">

                        <table className="manage-products-table">

                            <thead>
                                <tr>
                                    <th>PRODUCT</th>
                                    <th>CATEGORY</th>
                                    <th>BRAND</th>
                                    <th>PRICE</th>
                                    <th>STOCK</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredProducts.map(item => (

                                    <tr key={item._id}>

                                        <td className="manage-product-info">

                                            {item.image ? (
                                                <img
                                                    src={`${BASE_URL}${item.image}`}
                                                    alt={item.name}
                                                    style={{
                                                        backgroundColor: item.imageBgColor || "#181818"
                                                    }}
                                                />
                                            ) : (
                                                <div className="manage-no-image">
                                                    N/A
                                                </div>
                                            )}

                                            <span>{item.name}</span>

                                        </td>

                                        <td>{item.category}</td>

                                        <td>{item.brand}</td>

                                        <td>
                                            ₹{Number(item.price).toLocaleString("en-IN")}
                                        </td>

                                        <td>
                                            <span className={
                                                item.stock > 0
                                                    ? "manage-stock"
                                                    : "manage-stock-out"
                                            }>
                                                {item.stock > 0
                                                    ? `${item.stock} Units`
                                                    : "OUT OF STOCK"}
                                            </span>
                                        </td>

                                        <td>

                                            <div className="manage-actions">

                                                <button
                                                    className="manage-edit"
                                                    onClick={() =>
                                                        navigate(`/admin/edit-product/${item._id}`)
                                                    }
                                                >
                                                    EDIT
                                                </button>

                                                <button
                                                    className="manage-delete"
                                                    onClick={() => deleteProduct(item._id)}
                                                >
                                                    DELETE
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>

            <button
                className="manage-back-btn"
                onClick={() => navigate("/admin")}
            >
                ← BACK TO DASHBOARD
            </button>

        </div>

    );
}

export default ManageProducts;