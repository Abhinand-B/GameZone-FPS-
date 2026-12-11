import { useState, useEffect } from "react";

import { useParams, useNavigate } from "react-router-dom";

import BASE_URL from "../config";

import api from "../services/api";

import { useAuth } from "../context/AuthContext";

function Getproduct() {
    const { category } = useParams();

    const navigate = useNavigate();

    const { user } = useAuth();

    const [data, setData] = useState([]);

    const [loading, setLoading] = useState(true);

    const fetchdata = async () => {
        try {
            const result = await api.get("/product");
            setData(result.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchdata();
    }, [category]);

    const deleteProduct = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this component?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/product/${id}`);

            setData(prev => prev.filter(item => item._id !== id));
            alert("Component deleted successfully");
        } catch (error) {
            console.log(error);
            alert("Unable to delete component");
        }
    };

    const filteredProducts = data.filter(
        item => item.category.toLowerCase() === category.toLowerCase()
    );

    if (loading) {
        return <h2>Loading components...</h2>;
    }

    return (
        <div className="components-page">

            <nav className="components-nav">
                <div
                    className="components-nav-left"
                    style={{ display: "flex", alignItems: "center", gap: "16px" }}
                >
                    <h2 className="components-logo">GAME<span>ZONE</span></h2>

                    <button
                        type="button"
                        className="build-nav-btn"
                        onClick={() => navigate("/")}
                    >
                        ← Back to Home
                    </button>
                </div>

                <button
                    className="build-nav-btn"
                    onClick={() => navigate("/buildpc")}
                >
                    Build Your PC ↗
                </button>
            </nav>

            <section className="components-hero">
                <div className="hero-content">
                    <p className="hero-tag">GAMEZONE HARDWARE COLLECTION</p>

                    <h1>
                        EXPLORE <span>{category.toUpperCase()}</span>
                    </h1>

                    <p className="hero-description">
                        Discover powerful hardware and find the perfect
                        components for your ultimate PC build.
                    </p>

                    <div className="hero-info">
                        <span>● PREMIUM HARDWARE</span>
                        <span>● PERFORMANCE FIRST</span>
                    </div>
                </div>

                <div className="hero-decoration">
                    <div className="hero-circle"></div>
                    <h2>GZ</h2>
                </div>
            </section>

            <section className="products-section">

                <div className="products-heading">
                    <div>
                        <p className="section-tag">HARDWARE COLLECTION</p>
                        <h2>Available Components</h2>
                    </div>

                    <span className="product-count">
                        {filteredProducts.length} PRODUCTS
                    </span>
                </div>

                {filteredProducts.length === 0 ? (

                    <div className="empty-products">
                        <h2>NO COMPONENTS FOUND</h2>
                        <p>
                            There are currently no products available
                            in this category.
                        </p>
                    </div>

                ) : (

                    <div className="products-grid">

                        {filteredProducts.map(item => (

                            <div className="product-card" key={item._id}>

                                <div className="product-image">

                                    <span className="product-category">
                                        {item.category}
                                    </span>

                                    {item.image ? (
                                        <img
                                            src={`${BASE_URL}${item.image}`}
                                            alt={item.name}
                                        />
                                    ) : (
                                        <div className="no-image">
                                            IMAGE UNAVAILABLE
                                        </div>
                                    )}

                                </div>

                                <div className="product-details">

                                    <p className="product-brand">
                                        {item.brand}
                                    </p>

                                    <h3>{item.name}</h3>

                                    <div className="product-price">
                                        <span>₹{item.price.toLocaleString("en-IN")}</span>
                                        <small>
                                            {item.stock > 0
                                                ? "IN STOCK"
                                                : "OUT OF STOCK"}
                                        </small>
                                    </div>

                                    <div className="product-footer">

                                        <p>
                                            Available Units: <span>{item.stock}</span>
                                        </p>

                                        {user?.role === "admin" && (

                                            <div className="admin-actions">

                                                <button
                                                    className="edit-btn"
                                                    onClick={() =>
                                                        navigate(`/admin/edit-product/${item._id}`)
                                                    }
                                                >
                                                    EDIT
                                                </button>

                                                <button
                                                    className="delete-btn"
                                                    onClick={() => deleteProduct(item._id)}
                                                >
                                                    DELETE
                                                </button>

                                            </div>
                                        )}

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </section>

            <section className="build-banner">

                <div>
                    <p>READY TO BUILD?</p>
                    <h2>YOUR DREAM PC STARTS HERE.</h2>
                    <span>
                        Choose your components. Check compatibility.
                        Build without limits.
                    </span>
                </div>

                <button onClick={() => navigate("/buildpc")}>
                    BUILD YOUR PC →
                </button>

            </section>

        </div>
    );
}

export default Getproduct;
