import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Admin.css";

function AddProduct() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        category: "CPU",
        brand: "",
        price: "",
        stock: "",
        imageBgColor: "#181818",
        specifications: ""
    });

    const [image, setImage] = useState(null);

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            const data = new FormData();

            data.append("name", formData.name);
            data.append("category", formData.category);
            data.append("brand", formData.brand);
            data.append("price", formData.price);
            data.append("stock", formData.stock);
            data.append("imageBgColor", formData.imageBgColor);

            data.append(
                "specifications",
                JSON.stringify(JSON.parse(formData.specifications || "{}"))
            );

            if (image) {
                data.append("image", image);
            }

            await api.post("/product", data);

            alert("Product added successfully!");

            navigate("/admin/manage-products");

        } catch (error) {
            console.log(error);
            alert(error.response?.data?.message || "Unable to add product");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-form-page">

            <h1>Add New Product</h1>
            <p>Add a new hardware component to GameZone inventory.</p>

            <form onSubmit={handleSubmit} className="admin-product-form">

                <label>Product Name</label>
                <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                />

                <label>Category</label>
                <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                >
                    <option value="CPU">CPU</option>
                    <option value="GPU">GPU</option>
                    <option value="RAM">RAM</option>
                    <option value="Motherboard">Motherboard</option>
                    <option value="Storage">Storage</option>
                    <option value="PSU">PSU</option>
                    <option value="Cabinet">Cabinet</option>
                    <option value="Monitor">Monitor</option>
                    <option value="Gadgets">Gadgets</option>
                </select>

                <label>Brand</label>
                <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    required
                />

                <label>Price</label>
                <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    min="0"
                    required
                />

                <label>Stock</label>
                <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    min="0"
                    required
                />

                <label>Image Background Color</label>
                <input
                    type="color"
                    name="imageBgColor"
                    value={formData.imageBgColor}
                    onChange={handleChange}
                />

                <label>Product Specifications (JSON)</label>
                <textarea
                    name="specifications"
                    value={formData.specifications}
                    onChange={handleChange}
                    placeholder='{"capacity":"16GB","type":"DDR5","speed":"5600MHz"}'
                    rows="5"
                />

                <label>Product Image</label>
                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImage(e.target.files[0])}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "ADDING..." : "ADD PRODUCT"}
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/admin")}
                >
                    CANCEL
                </button>

            </form>

        </div>
    );
}

export default AddProduct;