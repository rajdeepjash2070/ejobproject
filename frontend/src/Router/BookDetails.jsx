import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "./Bookdetails.css";

function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

const BookDetails = () => {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [seller, setSeller] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [distance, setDistance] = useState(null);
  const [locationError, setLocationError] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get(`http://localhost:8000/api/books/${id}`)
      .then((res) => {
        setBook(res.data);

        if (res.data.bookshop_id != null) {
          return axios.get(
            `http://localhost:8000/api/bookshop/${res.data.bookshop_id}`
          );
        } else if (res.data.seller_id != null) {
          return axios.get(
            `http://localhost:8000/api/sellers/${res.data.seller_id}`
          );
        } else {
          throw new Error("No seller or bookshop ID found for this book.");
        }
      })
      .then((res) => {
        setSeller(res.data);
      })
      .catch((err) => {
        console.error("Error fetching book or seller/bookshop:", err);
      });
  }, [id]);

  // ✅ Distance based on book's location_lat / location_lng
  useEffect(() => {
    if (!book) return;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLat = position.coords.latitude;
          const userLng = position.coords.longitude;
          setUserLocation({ lat: userLat, lng: userLng });

          if (book.location_lat != null && book.location_lng != null) {
            const dist = getDistanceFromLatLonInKm(
              userLat,
              userLng,
              parseFloat(book.location_lat),
              parseFloat(book.location_lng)
            );
            setDistance(dist.toFixed(2));
          } else {
            console.warn("Book location coordinates missing.");
            setDistance("Unavailable");
          }
        },
        (err) => {
          console.error("Error getting user location:", err);
          setLocationError(true);
          setDistance("Unavailable");
        }
      );
    } else {
      console.error("Geolocation not supported by this browser.");
      setLocationError(true);
      setDistance("Unavailable");
    }
  }, [book]);

  const handleOrder = (saleType) => {
    if (book.seller_id != null) {
      navigate("/orders/create/seller", {
        state: {
          book_id: book.id,
          seller_id: seller.id,
          sale_type: saleType,
        },
      });
    } else if (book.bookshop_id != null) {
      navigate("/orders/create/bookshop", {
        state: {
          book_id: book.id,
          bookshop_id: book.bookshop_id,
          sale_type: saleType,
        },
      });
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



  if (!book) return <p>Loading book details...</p>;
  if (!seller) return <p>Loading seller details...</p>;

  return (
    <div className="container mt-4">
       <div id="google_translate_element"></div>
      <div className="details-bg-1">
        <h2>Details of {book.title}</h2>
        {book.images &&
          book.images.length > 0 &&
          book.images.map((imgUrl, idx) => (
            <img
              key={idx}
              src={imgUrl}
              alt={`${book.title} image ${idx + 1}`}
              style={{ width: "300px", borderRadius: "10px" }}
              className="m-4 img-shadow"
            />
          ))}
      </div>

      <div className="details-bg-2">
        <h4>
          <strong>Author:</strong> {book.author}
        </h4>
        <h5>
          <strong>Price:</strong> ₹{book.price}
        </h5>
        <h6>
          <strong>Condition:</strong> {book.condition}
        </h6>
        <h5>
          <strong>Years Used:</strong> {book.years_used}
        </h5>
        <h6>
          <strong>Description:</strong> {book.description}
        </h6>
        <h3 className="text-secondery">Status: {book.status}</h3>
      </div>

      <hr />

      <div className="details-bg-3">
        <h3>Seller Details</h3>
        <p>
          <strong>Name:</strong> {seller.name}
        </p>
        <p>
          <strong>Email:</strong> {seller.email}
        </p>
        <p>
          <strong>Phone:</strong> {seller.phone || "N/A"}
        </p>

        <p>
          <strong>Distance from you to book location:</strong>{" "}
          {distance === null
            ? "Calculating..."
            : distance === "Unavailable"
            ? locationError
              ? "Location access denied or unavailable"
              : "Book location unavailable"
            : `${distance} km`}
        </p>
      </div>

      {/* Order buttons same as before */}
      <div
        className="d-flex justify-content-center gap-3 m-4 p-4 "
        style={{ border: "2px solid lightblue", borderRadius: "25px" }}
      >
        {currentUser?.role == "seller" ? (
          <h3 className="text-center">
            Buying is not available for seller, you can register and login as
            buyer
          </h3>
        ) : (
          <h3 className="text-center text-info">
            Here are options to buy this book below{" "}
          </h3>
        )}

        <img
          src="https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExY3BlMDdrdjhqaTBhZGx4ZjVrYzZyMWV1Mm1yZzV0OWo0OTBnamN6eSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/duX7dEekgeAKEE5Cuf/giphy.gif"
          style={{ height: "100px", transform: "scaleX(-1)" }}
        />

        {/* If logged-in user is a bookshop */}
        {currentUser?.role === "bookshop" && (
          <>
            <button
              className="btn btn-primary m-3"
              onClick={() => handleOrder("physical")}
              style={{ fontSize: "25px" }}
            >
              Physical Visit
            </button>
            <button
              className="btn btn-success m-3"
              onClick={() => handleOrder("online")}
              style={{ fontSize: "25px" }}
            >
              Delivery
            </button>
          </>
        )}

        {/* If logged-in user is a buyer */}
        {currentUser?.role === "buyer" && (
          book.seller_id != null ? (
            <>
              <h4 className="text-center text-danger mt-4">
                For a normal buyer only Physical Visit is available when buying
                directly from a normal Seller
              </h4>
              <button
                className="btn btn-primary m-3"
                onClick={() => handleOrder("physical")}
                style={{ fontSize: "15px" }}
              >
                Physical Visit
              </button>
            </>
          ) : (
            <>
              <button
                className="btn btn-primary m-3"
                onClick={() => handleOrder("physical")}
                style={{ fontSize: "25px" }}
              >
                Physical Visit
              </button>
              <button
                className="btn btn-success m-3"
                onClick={() => handleOrder("online")}
                style={{ fontSize: "25px" }}
              >
                Delivery
              </button>
            </>
          )
        )}
      </div>
    </div>
  );
};

export default BookDetails;
