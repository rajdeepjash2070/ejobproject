// Login.jsx
import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./Login.css"

export default function Login() {
  const [role, setRole] = useState(""); // no default
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (selectedRole) => {
    setError("");
    try {
      // swapped endpoints
      const endpoint =
        selectedRole === "buyer"
          ? "http://localhost:8000/api/buyers"
          : "http://localhost:8000/api/sellers";

      const res = await axios.get(endpoint);

      const user = res.data.find((u) => u.email == email && u.password==password);
      console.log(user);

      if (!user) {
        setError(`${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} not found`);
        return;
      }

      if (user.password !== password) {
        setError("Invalid password");
        return;
      }

      localStorage.setItem("currentUser", JSON.stringify(user));
      window.location.href ="/";
    } catch (err) {
      console.error(err);
      setError("Error fetching data");
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center vh-100" style={{ marginTop: "50px" }}>
      <div className="card p-4 shadow-lg css-container" style={{ maxWidth: "400px", width: "100%" }}>
        <h3 className="text-center mb-4">Login as</h3>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!role) {
              setError("Please select Buyer or Seller first");
              return;
            }
            handleLogin(role);
          }}
        >
          {/* Role Buttons */}
          <div className="mb-3 text-center">
            <button
              type="button"
              className={`btn m-3 ${role === "buyer" ? "btn-success" : "btn-outline-success"}`}
              onClick={() => setRole("buyer")}
            >
              Buyer
            </button>
            or
            <button
              type="button"
              className={`btn m-3 ${role === "seller" ? "btn-info" : "btn-outline-info"}`}
              onClick={() => setRole("seller")}
            >
              Seller
            </button>
          </div>

          {/* Email */}
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password */}
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Error Message */}
          {error && <div className="alert alert-danger">{error}</div>}

          {/* Submit */}
          <button type="submit" className="btn btn-primary w-100">
            Login
          </button>

          <h5 className="text-center mt-3">
            Don't have an Account? <Link to="/register">Register</Link> here
          </h5>
        </form>
      </div>
    </div>
  );
}
