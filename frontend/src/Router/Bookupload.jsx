import React, { useState } from "react";
import axios from "axios";

const Bookupload = () => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  console.log(currentUser);
  

  const competitiveExams = [
    "JEE Main",
    "JEE Advanced",
    "NEET",
    "GATE",
    "CAT",
    "XAT",
    "MAT",
    "SSC CGL",
    "SSC CHSL",
    "IBPS PO",
    "IBPS Clerk",
    "RBI Grade B",
    "UPSC CSE",
    "UPSC CDS",
    "NDA",
    "CLAT",
    "AILET",
    "BITSAT",
    "State PSC Exams",
  ];

  const conditions = ["New", "Like New", "Good", "Fair", "Poor"];

  const [formData, setFormData] = useState({
    title: "",
    author: "",
    isbn: "",
    price: "",
    condition: "",
    years_used: "",
    exam_name: "",
    description: "",
    location_lat: currentUser.role === "bookshop" ? currentUser.latitude : "",
    location_lng: currentUser.role === "bookshop" ? currentUser.longitude : "",
    upi_id: "",
    images: [],
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleExamChange = (e) => {
    const selectedOptions = Array.from(e.target.selectedOptions, (opt) => opt.value);
    setFormData({ ...formData, exam_name: selectedOptions });
  };

  const handleImages = (e) => {
    setFormData({ ...formData, images: e.target.files });
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFormData({
            ...formData,
            location_lat: pos.coords.latitude,
            location_lng: pos.coords.longitude,
          });
        },
        (err) => {
          console.error(err);
          alert("Failed to get location");
        }
      );
    } else {
      alert("Geolocation not supported");
    }
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  const data = new FormData();

  for (let key in formData) {
    if (key === "images") {
      for (let i = 0; i < formData.images.length; i++) {
        data.append("images", formData.images[i]);
      }
    } else if (key === "exam_name") {
      // If exam_name is an array
      if (Array.isArray(formData.exam_name)) {
        formData.exam_name.forEach((exam) => data.append("exam_name[]", exam));
      } else {
        data.append("exam_name", formData.exam_name);
      }
    } else {
      data.append(key, formData[key]);
    }
  }

  // Add only the relevant ID
  console.log(currentUser.role);
  
  if (currentUser.role === "bookshop") {

  data.append("bookshop_id", String(currentUser.id)); // important: stringify
 
  
} else {
  data.append("seller_id", String(currentUser.id));
}

  try {
    const res = await axios.post("http://localhost:8000/api/books", data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    alert(res.data.message);
  } catch (err) {
    console.error(err);
    alert("Failed to upload book");
  }
};


  return (
    <div className="container mt-5">
      <div className="card shadow">
        <div className="card-header bg-primary text-white">
          <h4 className="mb-0">Upload a Book</h4>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            {/* Book Info */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Title</label>
                <input
                  name="title"
                  className="form-control"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Author</label>
                <input
                  name="author"
                  className="form-control"
                  value={formData.author}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="row">
              <div className="col-md-4 mb-3">
                <label className="form-label">ISBN</label>
                <input
                  name="isbn"
                  className="form-control"
                  value={formData.isbn}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">Price</label>
                <input
                  name="price"
                  type="number"
                  className="form-control"
                  value={formData.price}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">Condition</label>
                <select
                  name="condition"
                  className="form-control"
                  value={formData.condition}
                  onChange={handleChange}
                >
                  <option value="">Select Condition</option>
                  {conditions.map((cond, index) => (
                    <option key={index} value={cond}>
                      {cond}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="row">
              <div className="col-md-4 mb-3">
                <label className="form-label">Years Used</label>
                <input
                  name="years_used"
                  type="number"
                  className="form-control"
                  value={formData.years_used}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-4 mb-3">
  <label className="form-label">Exam Name</label>
  <select
    name="exam_name"
    className="form-control"
    value={formData.exam_name}
    onChange={(e) => setFormData({ ...formData, exam_name: e.target.value })}
  >
    <option value="">Select Exam</option>
    {competitiveExams.map((exam, index) => (
      <option key={index} value={exam}>
        {exam}
      </option>
    ))}
  </select>
</div>

              <div className="col-md-4 mb-3">
                <label className="form-label">UPI ID</label>
                <input
                  name="upi_id"
                  className="form-control"
                  value={formData.upi_id}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Description */}
            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                className="form-control"
                rows="3"
                value={formData.description}
                onChange={handleChange}
              ></textarea>
            </div>

            {/* Location */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Latitude</label>
                <input
                  name="location_lat"
                  className="form-control"
                  value={formData.location_lat}
                  onChange={handleChange}
                  readOnly={currentUser.role === "bookshop"}
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Longitude</label>
                <input
                  name="location_lng"
                  className="form-control"
                  value={formData.location_lng}
                  onChange={handleChange}
                  readOnly={currentUser.role === "bookshop"}
                />
              </div>
            </div>

            {currentUser.role !== "bookshop" && (
              <div className="mb-3">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={getCurrentLocation}
                >
                  Get Current Location
                </button>
              </div>
            )}

            {/* Images */}
            <div className="mb-3">
              <label className="form-label">Book Images</label>
              <input
                type="file"
                multiple
                className="form-control"
                onChange={handleImages}
              />
            </div>

            <button type="submit" className="btn btn-success w-100">
              Upload Book
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Bookupload;
