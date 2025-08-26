import React, { useState } from "react";
import axios from "axios";
import "./Register.css"



export default function Register() {
  const [role, setRole] = useState("seller");
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    location: "",
    location_lat: "",    // added
    location_lng: "",    // added
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };


  // Inside your Register component, add this function:

const handleGetLocation = () => {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by your browser");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      setFormData((prev) => ({
        ...prev,
        location_lat: position.coords.latitude.toFixed(6),
        location_lng: position.coords.longitude.toFixed(6),
      }));
      alert("Location fetched successfully!");
    },
    (error) => {
      alert("Unable to retrieve your location. Please allow location access.");
      console.error(error);
    }
  );
};




  const handleSubmit = async (e) => {
    e.preventDefault();

    // if (formData.password !== formData.confirmPassword) {
    //   alert("Passwords do not match!");
    //   return;
    // }

    const payload = {
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      location: formData.location,
      location_lat: formData.location_lat ? parseFloat(formData.location_lat) : null,
      location_lng: formData.location_lng ? parseFloat(formData.location_lng) : null,
      password: formData.password,
      role,
    };

    if (role === "buyer") {
      try {
        const res = await axios.post("http://localhost:8000/api/buyers", payload);

        if (res.status >= 200 && res.status < 300) {
          alert("✅ Registration successful!");
          setFormData({
            name: "",
            phone: "",
            email: "",
            location: "",
            location_lat: "",
            location_lng: "",
            password: "",
          });
        }
      } catch (err) {
        console.error("Error registering user:", err);
        alert(
          err.response?.data?.error || "❌ Something went wrong. Try again later."
        );
      }
    } else {
      try {
        const res = await axios.post("http://localhost:8000/api/sellers", payload);

        if (res.status >= 200 && res.status < 300) {
          alert("✅ Registration successful!");
          setFormData({
            name: "",
            phone: "",
            email: "",
            location: "",
            location_lat: "",
            location_lng: "",
            password: "",
          });
        }
      } catch (err) {
        console.error("Error registering user:", err);
        alert(
          err.response?.data?.error || "❌ Something went wrong. Try again later."
        );
      }
    }
  };

  return (
    <div className="container register-container mt-5" style={{ maxWidth: "500px" }}>
      <h2 className="mb-4 text-center">
        Register as {role === "seller" ? "Book Seller" : "Book Buyer"}
      </h2>

      {/* Role Toggle */}
      <div className="mb-3 d-flex justify-content-center gap-3">
        <button
          type="button"
          className={`btn ${
            role === "seller" ? "btn m-3" : "btn-outline m-3"
          }`}
          onClick={() => setRole("seller")}
        >
          Book Seller
        </button>
        <button
          type="button"
          className={`btn ${
            role === "buyer" ? "btn m-3" : "btn-outline m-3"
          }`}
          onClick={() => setRole("buyer")}
        >
          Book Buyer
        </button>
      </div>

      {/* Registration Form */}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          className="form-control mb-2"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <input
          type="tel"
          name="phone"
          className="form-control mb-2"
          placeholder="Phone Number"
          value={formData.phone}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          className="form-control mb-2"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
        />

        <input
          type="text"
          name="location"
          className="form-control mb-2"
          placeholder="City / Pin Code"
          value={formData.location}
          onChange={handleChange}
          required
        />

       {/* Latitude input */}
<input
  type="number"
  step="any"
  name="location_lat"
  className="form-control mb-2"
  placeholder="Latitude"
  value={formData.location_lat}
  onChange={handleChange}
  required
/>


<input
  type="number"
  step="any"
  name="location_lng"
  className="form-control mb-2"
  placeholder="Longitude"
  value={formData.location_lng}
  onChange={handleChange}
  required
/>

<button
  type="button"
  className="btn btn-secondary mb-3"
  onClick={handleGetLocation}
>
  Get My Location
</button>


        <input
          type="password"
          name="password"
          className="form-control mb-2"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <button type="submit" className="btn btn-info w-100">
          Register
        </button>
      </form>
    </div>
  );
}
