import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Dashboardbookshop.css"
import { Link } from "react-router-dom";


const Dashboardbookshop = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buyerLocation, setBuyerLocation] = useState(null);
  const [distanceMap, setDistanceMap] = useState({});
  const [updatingOrderId,setUpdatingOrderId]=useState(null)
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const buyerId = currentUser?.id;

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const toRad = (value) => (value * Math.PI) / 180;
    const R = 6371; // km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  useEffect(() => {
    axios
      .get(`http://localhost:8000/api/orders/details`)
      .then((res) => {
        setOrders(res.data);
      })
      .catch((err) => {
        console.error("Error fetching orders:", err);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleGetBuyerLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setBuyerLocation(coords);

        const distances = {};
        orders.forEach((order) => {
          if (order.buyer_lat && order.buyer_lng) {
            distances[order.order_id] = calculateDistance(
              coords.lat,
              coords.lng,
              Number(order.buyer_lat),
              Number(order.buyer_lng)
            ).toFixed(2);
          } else {
            distances[order.order_id] = "-";
          }
        });
        setDistanceMap(distances);
      },
      (error) => {
        alert("Unable to retrieve your location");
        console.error(error);
      }
    );
  };

  if (loading) return <p>Loading orders...</p>;
  if (!buyerId) return <p>Please log in to view orders.</p>;

  // Separate orders into two categories
  const booksSoldByBookshop = orders.filter((o) => o.seller_id === null);
  const booksBoughtByBookshop = orders.filter((o) => o.buyer_id === null);
console.log(booksBoughtByBookshop);
 const updateOrderStatus = async (orderId, newStatus) => {
    let confirmMsg =
      newStatus === "completed"
        ? "Are you sure you want to mark this book as sold?"
        : "Are you sure you want to cancel this order?";
    if (!window.confirm(confirmMsg)) return;

    try {
      setUpdatingOrderId(orderId);

      await axios.patch(`http://localhost:8000/api/orders/${orderId}/status`, {
        status: newStatus,
      });

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } catch (error) {
      
      console.error(error);
    } finally {
      setUpdatingOrderId(null);
    }
  };


    const handleLogout=()=>{
    localStorage.removeItem("currentUser")
  }



  return (
    <>
       <div>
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
      </ul>

      {/* ✅ Right side Login/Logout */}
      <ul className="navbar-nav ms-auto">
        <li className="nav-item">
          {currentUser ? (
            <button className="btn login-logout" onClick={handleLogout}>
              <a className="nav-link text-dark text-white" href="/login">
                Log Out
              </a>
            </button>
          ) : (
            <button className="btn login-logout">
            <a href="/login">
              
                Login
              
            </a>
            </button>
          )}
        </li>
      </ul>
    </div>
  </div>
</nav>
    </div>
    <div className="container mt-4">


      <h1 className="text-center">Bookshop Dashboard</h1>

<div className="d-flex justify-content-center">
<button className="btn btn-info">
<Link to="/bookupload" style={{color:"white",fontSize:"20px"}}>Sell a Book ⬆️ </Link>
</button>
</div>

      <button className="btn btn-primary mb-3" onClick={handleGetBuyerLocation}>
        Get My Location & Calculate Distances
      </button>

      {/* Books Sold by Bookshop */}
      <h3 className="mt-4">Books Sold by Bookshop</h3>
      <table className="table table-bordered">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Book Image</th>
            <th>Book Title</th>
            <th>Author</th>
            <th>Price</th>
            <th>Buyer Name</th>
            <th>Buyer Address</th>
            <th>Buyer Phone Number</th>
           
            <th>Distance (km)</th>
            <th>Sold or Cancell The status as shown</th>
          </tr>
        </thead>
        <tbody>
          {booksSoldByBookshop.map((order) => (
            <tr key={order.order_id}>
              <td>{order.order_id}</td>
              <td><img src={order.book_images[0]} style={{width:"160px",height:"auto"}}/></td>
              <td>{order.book_title}</td>
              <td>{order.book_author}</td>
              <td>{order.price}</td>
              <td>{order.buyer_name}</td>
              <td>{order.buyer_address}</td>
              <td>{order.buyer_phone}</td>
              <td>{distanceMap[order.order_id] || "-"}</td>

               <td>
                  {/* Show buttons only if status is not completed or cancelled */}
                  {order.status !== "completed" && order.status !== "cancelled" ? (
                    <>
                     <button
                          className="btn btn-success btn-sm me-2"
                          onClick={() => updateOrderStatus(order.order_id, "completed")}
                          disabled={updatingOrderId === order.id}
                        >
                          {updatingOrderId === order.id ? "Updating..." : "Mark as Sold"}
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => updateOrderStatus(order.order_id, "cancelled")}
                          disabled={updatingOrderId === order.id}
                        >
                          {updatingOrderId === order.id ? "Updating..." : "Cancel"}
                        </button>
                    </>
                  ) : (
                    <span className={`text-${order.status === "completed" ? "success" : "danger"}`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  )}
                </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Books Bought by Bookshop */}
      <h3 className="mt-4">Books Bought by Bookshop</h3>
      <table className="table table-bordered">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Book Image</th>
            <th>Book Title</th>
            <th>Author</th>
            <th>Price</th>
            <th>Seller Name</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {booksBoughtByBookshop.map((order) => (
            <tr key={order.order_id}>
              <td>{order.order_id}</td>
              <td><img src={order.book_images[0]} style={{width:"160px",height:"auto"}}/></td>
              <td>{order.book_title}</td>
              <td>{order.book_author}</td>
              <td>{order.price}</td>
              <td>{order.seller_name || "-"}</td>
              <td>{order.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
};

export default Dashboardbookshop;
