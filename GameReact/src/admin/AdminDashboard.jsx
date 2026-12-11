import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "./Admin.css";

const CATEGORIES = ["CPU","GPU","RAM","Motherboard","Storage","PSU","Cabinet","Monitor","Gadgets"];
const LOW_STOCK = 5;
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

function AdminDashboard() {

    const navigate = useNavigate();
    const { user } = useAuth();

    const [products, setProducts] = useState([]);
    const [status, setStatus] = useState("loading");

    const load = () => {
        setStatus("loading");
        api.get("/product")
            .then((res) => {
                setProducts(Array.isArray(res.data) ? res.data : res.data.products || []);
                setStatus("ready");
            })
            .catch(() => setStatus("error"));
    };

    useEffect(load, []);

    const stats = useMemo(() => {
        const byCat = CATEGORIES.map((c) => {
            const list = products.filter((p) => p.category === c);
            return { c, count: list.length, value: list.reduce((s, p) => s + p.price * p.stock, 0) };
        });
        return {
            total: products.length,
            units: products.reduce((s, p) => s + Number(p.stock || 0), 0),
            value: products.reduce((s, p) => s + p.price * p.stock, 0),
            byCat,
            maxCat: Math.max(1, ...byCat.map((x) => x.value)),
            low: products.filter((p) => p.stock <= LOW_STOCK).sort((a, b) => a.stock - b.stock),
        };
    }, [products]);

    return (
        <div className="admin-dashboard">

            <aside className="admin-sidebar">

                <h2>GAME<span>ZONE</span></h2>

                <p className="admin-label">ADMIN PANEL</p>

                <nav>
                    <button onClick={() => navigate("/admin")}>
                        Dashboard
                    </button>

                    <button onClick={() => navigate("/admin/add-product")}>
                        Add Product
                    </button>

                    <button onClick={() => navigate("/admin/manage-products")}>
                        Manage Products
                    </button>
                </nav>

                <button
                    className="admin-logout"
                    onClick={() => navigate("/")}
                >
                    Back to Home
                </button>

            </aside>

            <main className="admin-main">

                <header className="admin-header">
                    <div>
                        <p>GAMEZONE MANAGEMENT</p>
                        <h1>Admin Dashboard</h1>
                    </div>

                    <div className="admin-profile">
                        <span>ADMIN</span>
                        <h3>{user?.username}</h3>
                    </div>
                </header>

                <section className="admin-welcome">
                    <p className="admin-live"><i aria-hidden="true" />Store overview</p>
                    <h2>Welcome Back, {user?.username}!</h2>
                    <p>
                        Manage your gaming components and keep
                        your hardware collection updated.
                    </p>
                </section>

                {status === "error" && (
                    <p className="admin-error" role="alert">
                        Inventory could not be loaded.{" "}
                        <button type="button" className="admin-linkbtn" onClick={load}>Try again</button>
                    </p>
                )}

                <section className="admin-stats" aria-label="Inventory summary">
                    <div className="admin-stat">
                        <b>{status === "ready" ? stats.total : "–"}</b>
                        <span>Products listed</span>
                    </div>
                    <div className="admin-stat">
                        <b>{status === "ready" ? stats.units.toLocaleString("en-IN") : "–"}</b>
                        <span>Units in stock</span>
                    </div>
                    <div className={`admin-stat ${stats.low.length ? "is-warn" : ""}`}>
                        <b>{status === "ready" ? stats.low.length : "–"}</b>
                        <span>Low or out of stock</span>
                    </div>
                    <div className="admin-stat">
                        <b>{status === "ready" ? inr(stats.value) : "–"}</b>
                        <span>Inventory value</span>
                    </div>
                </section>

                <section className="admin-split">

                    <div className="admin-panel">
                        <h3>Inventory value by category</h3>
                        <ul className="admin-cats">
                            {stats.byCat.map((x) => (
                                <li key={x.c}>
                                    <span>{x.c}</span>
                                    <div className="admin-bar">
                                        <i style={{ width: `${(x.value / stats.maxCat) * 100}%` }} />
                                    </div>
                                    <em>{x.count} item{x.count === 1 ? "" : "s"}</em>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="admin-panel">
                        <h3>Restock soon</h3>
                        {status !== "ready" ? (
                            <p className="admin-ok">Loading…</p>
                        ) : stats.low.length === 0 ? (
                            <p className="admin-ok">Every product has more than {LOW_STOCK} units.</p>
                        ) : (
                            <ul className="admin-alerts">
                                {stats.low.slice(0, 5).map((p) => (
                                    <li key={p._id || p.id}>
                                        <span>{p.name}</span>
                                        <b>{p.stock === 0 ? "Out of stock" : `${p.stock} left`}</b>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                </section>

                <section className="admin-cards">

                    <div className="admin-card">
                        <p>PRODUCT MANAGEMENT</p>
                        <h2>Manage Products</h2>
                        <button onClick={() => navigate("/admin/manage-products")}>
                            VIEW PRODUCTS →
                        </button>
                    </div>

                    <div className="admin-card">
                        <p>INVENTORY MANAGEMENT</p>
                        <h2>Add New Product</h2>
                        <button onClick={() => navigate("/admin/add-product")}>
                            ADD PRODUCT →
                        </button>
                    </div>

                </section>

            </main>

        </div>
    );
}

export default AdminDashboard;
