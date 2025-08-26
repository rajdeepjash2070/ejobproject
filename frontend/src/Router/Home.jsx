import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./Home.css";

// 📍 Function to calculate distance between two coordinates (Haversine Formula)
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return Infinity;
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

const Home = () => {
  const [books, setBooks] = useState([]);
  const [query, setQuery] = useState("");
  const [myLocation, setMyLocation] = useState(null);
  const [maxDistance, setMaxDistance] = useState(null);

  useEffect(() => {
    axios
      .get("http://localhost:8000/api/books")
      .then((res) => setBooks(res.data))
      .catch((err) => console.error(err));
  }, []);

  // 📍 Get my current location once on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setMyLocation({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
          });
        },
        (err) => {
          console.error("Unable to fetch location", err);
        }
      );
    }
  }, []);

  const user = JSON.parse(localStorage.getItem("currentUser"));

  // ✅ Normalize function
  const normalize = (str) => {
    return str
      ? str.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim()
      : "";
  };

  // 📍 Handle distance filter
  const handleNearbyClick = (distanceKm) => {
    if (distanceKm === "all") {
      setMaxDistance(null);
    } else {
      setMaxDistance(distanceKm);
    }
  };



    useEffect(() => {
      const addGoogleTranslateScript = () => {
        if (!document.querySelector("#google-translate-script")) {
          const script = document.createElement("script");
          script.id = "google-translate-script";
          script.src =
            "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
          document.body.appendChild(script);
        }
  
        window.googleTranslateElementInit = () => {
          new window.google.translate.TranslateElement(
            { pageLanguage: "en" },
            "google_translate_element"
          );
        };
      };
  
      addGoogleTranslateScript();
    }, []);




  return (
    <>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-light bg-light">
        <div className="container-fluid">
          <a className="navbar-brand text-white logo" href="#">
            পুস্তক সন্ধান
          </a>
          <div className="collapse navbar-collapse" id="navbarNav">
            {/* ✅ Left side menu */}
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <a className="nav-link text-dark active " href="/">
                  Home
                </a>
              </li>

              {user?.role === "buyer" && (
                <li className="nav-item">
                  <a
                    className="nav-link text-dark active dashboard"
                    href="/buyer-dashboard"
                  >
                    Your Dashboard
                  </a>
                </li>
              )}

              {user?.role === "seller" && (
                <li className="nav-item">
                  <a
                    className="nav-link text-dark active dashboard"
                    href="/seller-dashboard"
                  >
                    Seller Dashboard
                  </a>
                </li>
              )}

              {user?.role === "bookshop" && (
                <li className="nav-item">
                  <a
                    className="nav-link text-dark active dashboard"
                    href="/bookshop-dashboard"
                  >
                    Bookshop Dashboard
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
      </nav>

      <div id="google_translate_element"></div>

      {/* Search Bar */}
      <form
        className="d-flex"
        onSubmit={(e) => {
          e.preventDefault();
        }}
      >
        <input
          className="form-control m-4"
          type="search"
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="btn btn-primary m-4" type="submit">
          Search
        </button>
      </form>

      {/* 📍 Nearby Filter Buttons */}
      <div className="d-flex justify-content-center mb-3">
        {[5, 10, 20, 30].map((km) => (
          <button
            key={km}
            className="btn btn-outline-primary m-1"
            onClick={() => handleNearbyClick(km)}
          >
            Nearby {km} km
          </button>
        ))}
        <button
          className="btn btn-outline-secondary m-1"
          onClick={() => handleNearbyClick("all")}
        >
          All
        </button>
      </div>

      {/* Book List */}
      <div className="container mt-4">
        <h2 className="mb-3">📚 Available Books</h2>
        <div className="row">
          {books
            .map((item) => {
              // 📍 Distance calculation
              let distance = null;
              if (myLocation && maxDistance !== null) {
                const lat = parseFloat(item.location_lat);
                const lon = parseFloat(item.location_lng);

                if (!isNaN(lat) && !isNaN(lon)) {
                  distance = getDistanceFromLatLonInKm(
                    myLocation.lat,
                    myLocation.lon,
                    lat,
                    lon
                  );
                }
              }

              // ✅ Search scoring
              const searchableText = normalize(
                `${item.title} ${item.exam_name} ${item.author} ${item.price} ${
                  item.subject || ""
                }`
              );

              const queryNorm = normalize(query);
              const queryWords = queryNorm.split(/\s+/).filter(Boolean);

              let score = 0;
              if (queryNorm) {
                const fuzzyPattern = new RegExp(
                  queryNorm.split("").join(".*"),
                  "i"
                );
                if (fuzzyPattern.test(searchableText)) score += 2;
              }
              queryWords.forEach((word) => {
                if (searchableText.includes(word)) score += 3;
              });
              if (
                queryWords.length > 0 &&
                queryWords.every((word) => searchableText.includes(word))
              ) {
                score += 5;
              }

              return { ...item, score, distance };
            })
            .filter((item) => {
              if (query.trim() === "") return true;
              return item.score > 0;
            })
            .filter((item) => {
              if (!myLocation || maxDistance === null) return true;
              return item.distance <= maxDistance;
            })
            .sort((a, b) => b.score - a.score)
            .map((book) => (
              <div className="col-md-6 mb-4" key={book.id}>
                <div className="book-card shadow-sm">
                  {/* Left Page - Book Cover */}
                  <div className="book-page left-page">
                    <img
                      src={book.images[0]}
                      alt={book.title}
                      className="book-cover"
                    />
                  </div>

                  {/* Right Page - Book Details */}
                  <div className="book-page right-page">
                    <div className="book-body">
                      <h5 className="book-title text-white">{book.title}</h5>
                      <h6 className="m-0 text-white fw-bolder">
                        Author: {book.author || "Unknown Author"}
                      </h6>
                      <h6 className="text-white fw-bolder m-0">
                        For the exam: {book.exam_name}
                      </h6>
                      <h6 className="m-0 text-white fw-bolder">
                        It is a {book.subject} book
                      </h6>
                      <h6 className="m-0 text-center fw-bolder book-price">
                        Price: ₹{parseInt(book.price)}
                      </h6>

                      {book.distance !== null && (
                        <p className="fw-bolder p-2 mt-2" style={{backgroundColor:"white",borderRadius:"20px"}}>
                          📍 {book.distance.toFixed(1)} km away
                        </p>
                      )}
                        
                      <h6 className="text-white fw-bolder">
                        Condition: {book.condition} <br />
                        Years Used: {book.years_used || 0}
                      </h6>

                      {book.status !== "available" ? (
                        <button className="btn">SOLD</button>
                      ) : (
                        <Link to={`/book/${book.id}`} className="btn btn-info">
                          See Details
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </>
  );
};

export default Home;
