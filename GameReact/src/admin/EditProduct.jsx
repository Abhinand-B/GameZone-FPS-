import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import BASE_URL from "../config";
import api from "../services/api";
import "./Admin.css";

function EditProduct() {

    const { id } = useParams();

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        category: "",
        brand: "",
        price: "",
        stock: "",
        imageBgColor: "#181818",
        specifications: "{}"
    });

    const [image, setImage] = useState(null);

    const [currentImage, setCurrentImage] = useState("");

    const [loading, setLoading] = useState(true);

    const fetchProduct = async () => {

        try {

            const result = await api.get(`/product/${id}`);

            const product = result.data;

            setFormData({
                name: product.name,
                category: product.category,
                brand: product.brand,
                price: product.price,
                stock: product.stock,
                imageBgColor: product.imageBgColor || "#181818",
                specifications: JSON.stringify(
                    product.specifications || {},
                    null,
                    2
                )
            });

            setCurrentImage(product.image);

        } catch (error) {

            console.log(error);
            alert("Unable to fetch product");

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProduct();
    }, [id]);

    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            const data = new FormData();

            data.append("name", formData.name);
            data.append("category", formData.category);
            data.append("brand", formData.brand);
            data.append("price", formData.price);
            data.append("stock", formData.stock);
            data.append("imageBgColor", formData.imageBgColor);

            let specifications;
            try {
                specifications = JSON.parse(formData.specifications || "{}");
            } catch {
                alert("Specifications must be valid JSON, for example {\"wattage\": 650}");
                return;
            }

            data.append("specifications", JSON.stringify(specifications));

            if (image) {
                data.append("image", image);
            }

            await api.put(`/product/${id}`, data);

            alert("Product updated successfully!");

            navigate("/admin/manage-products");

        } catch (error) {

            console.log(error);
            alert(error.response?.data?.message || "Unable to update product");

        }

    };

    if (loading) {
        return <h2>Loading product...</h2>;
    }

    return (

        <div className="admin-form-page">

            <h1>Edit Product</h1>
            <p>Update existing hardware component details.</p>

            <form
                onSubmit={handleSubmit}
                className="admin-product-form"
            >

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

                <label>Specifications (JSON)</label>
                <textarea
                    name="specifications"
                    value={formData.specifications}
                    onChange={handleChange}
                    rows="6"
                />

                <label>Current Product Image</label>

                {currentImage && (
                    <img
                        src={`${BASE_URL}${currentImage}`}
                        alt="Current product"
                        className="edit-product-image"
                    />
                )}

                <label>Replace Image (Optional)</label>

                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImage(e.target.files[0])}
                />

                <button type="submit">
                    UPDATE PRODUCT
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/admin/manage-products")}
                >
                    CANCEL
                </button>

            </form>

        </div>

    );

}

export default EditProduct;