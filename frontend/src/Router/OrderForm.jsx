import { useLocation, useNavigate } from "react-router-dom";
import React, { useEffect, useState } from "react";
import axios from "axios";

function OrderForm() {
  const location = useLocation();
  const navigate = useNavigate();


  const { book_id, bookshop_id, sale_type } = location.state || {};
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  console.log(bookshop_id);
  const [formData, setFormData] = useState({
    book_id: book_id || "",
    seller_id: null,
    buyer_id: "",
    bookshop_id: bookshop_id || null,
    sale_type: sale_type || "physical",
    price: "",
    buyer_lat: "",
    buyer_lng: "",
  });

  // Set buyer_id or bookshop_id based on user role on mount
  useEffect(() => {
    if (!book_id) {
      alert("Missing book or seller info, redirecting...");
      navigate("/");
      return;
    }

    if (currentUser) {
      if (currentUser.role === "buyer") {
        setFormData((prev) => ({
          ...prev,
          buyer_id: currentUser.id,
          bookshop_id: bookshop_id,
        }));
      } else if (currentUser.role === "bookshop") {
        setFormData((prev) => ({
          ...prev,
          bookshop_id: currentUser.id,
          buyer_id: null,
        }));
      }
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData((prev) => ({
            ...prev,
            buyer_lat: position.coords.latitude.toFixed(6),
            buyer_lng: position.coords.longitude.toFixed(6),
          }));
        },
        (error) => {
          alert("Error getting location: " + error.message);
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log(formData);
    
    try {
      const res = await axios.post("http://localhost:8000/api/orders", formData);
      alert("Order created with ID: " + res.data.id);
      navigate("/");
    } catch (err) {
      alert("Failed to create order: " + (err.response?.data?.error || err.message));
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: "400px", margin: "auto" }}>
      <input
        name="book_id"
        placeholder="Book ID"
        value={formData.book_id}
        readOnly
        style={{ marginBottom: "10px", width: "100%" }}
      />
      <input
        name="bookshop_id"
        placeholder="Bookshop ID"
        value={formData.bookshop_id}
        readOnly
        style={{ marginBottom: "10px", width: "100%" }}
      />

      {/* No manual buyer_id or bookshop_id inputs */}

      <select
        name="sale_type"
        value={formData.sale_type}
        onChange={handleChange}
        required
        style={{ marginBottom: "10px", width: "100%" }}
      >
        <option value="physical">Physical</option>
        <option value="online">Delivery</option>
      </select>

      <input
        name="price"
        type="number"
        step="0.01"
        placeholder="Price"
        value={formData.price}
        onChange={handleChange}
        required
        style={{ marginBottom: "10px", width: "100%" }}
      />

      <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
        <input
          name="buyer_lat"
          type="number"
          step="0.000001"
          placeholder="Buyer Latitude"
          value={formData.buyer_lat}
          onChange={handleChange}
          required
          style={{ flex: 1 }}
        />
        <input
          name="buyer_lng"
          type="number"
          step="0.000001"
          placeholder="Buyer Longitude"
          value={formData.buyer_lng}
          onChange={handleChange}
          required
          style={{ flex: 1 }}
        />
      </div>

      <button
        type="button"
        onClick={handleGetLocation}
        style={{ marginBottom: "15px", width: "100%" }}
      >
        Get My Location
      </button>

      <button type="submit" style={{ width: "100%" }}>
        Create Order
      </button>

      <h6 className="text-danger">For Normal Buyers: Delivery Charges 6.5 rupees per KM will be added the book selling price when buying from bookshops if you dont choose Physical Visit </h6>
    
    </form>
  );
}

export default OrderForm;
