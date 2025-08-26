import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Dashboardbuyer.css"
const Dashboardbuyer = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buyerLocation, setBuyerLocation] = useState(null);
  const [distanceMap, setDistanceMap] = useState({});
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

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
        // Only show orders for the logged-in buyer
        const buyerOrders = res.data.filter((o) => o.buyer_id === buyerId);
        setOrders(buyerOrders);
      })
      .catch((err) => {
        console.error("Error fetching buyer orders:", err);
      })
      .finally(() => setLoading(false));
  }, [buyerId]);

 const handleGetBuyerLocation = () => {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by your browser");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const buyerLat = position.coords.latitude;
      const buyerLng = position.coords.longitude;
      setBuyerLocation({ lat: buyerLat, lng: buyerLng });

      const distances = {};
      orders.forEach((order) => {
        let targetLat = null;
        let targetLng = null;

        // If seller exists (lat/lng not null) → use seller coordinates
        if (order.seller_lat && order.seller_lng) {
          targetLat = Number(order.seller_lat);
          targetLng = Number(order.seller_lng);
        }
        // Otherwise, use bookshop coordinates
        else if (order.bookshop_lat && order.bookshop_lng) {
          targetLat = Number(order.bookshop_lat);
          targetLng = Number(order.bookshop_lng);
        }

        if (targetLat !== null && targetLng !== null) {
          distances[order.order_id] = calculateDistance(
            buyerLat,
            buyerLng,
            targetLat,
            targetLng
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


  const updateOrderStatus = async (orderId, newStatus) => {
    let confirmMsg =
      newStatus === "completed"
        ? "Are you sure you want to mark this order as received?"
        : "Are you sure you want to cancel this order?";
    if (!window.confirm(confirmMsg)) return;

    try {
      setUpdatingOrderId(orderId);

      await axios.patch(`http://localhost:8000/api/orders/${orderId}/status`, {
        status: newStatus,
      });

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.order_id === orderId ? { ...order, status: newStatus } : order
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


  if (loading) return <p>Loading your orders...</p>;
  if (!buyerId) return <p>Please log in to view your orders.</p>;

  console.log(orders);
  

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






      <h2>Buyer Dashboard</h2>

      <button className="btn btn-primary mb-3" onClick={handleGetBuyerLocation}>
        Get My Location & Calculate Distances
      </button>

      <h3 className="mt-4">Your Orders</h3>
      <table className="table table-bordered">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Book Image</th>
            <th>Book Title</th>
            <th>Author</th>
            <th>Price</th>
            <th>Seller Name</th>
            <th>Seller Address</th>
            <th>Seller Phone</th>
            <th>Distance (km)</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.order_id}>
              <td>{order.order_id}</td>
              <td>
                <img
                  src={order.book_images[0]}
                  style={{ width: "160px", height: "auto" }}
                  alt={order.book_title}
                />
              </td>
              <td>{order.book_title}</td>
              <td>{order.book_author}</td>
              <td>{order.price}</td>
             <td>
  {order.seller_id
    ? order.seller_name || "-"
    : order.bookshop_name || "-"}
</td>
<td>
  {order.seller_id
    ? order.seller_phone || "-"
    : order.bookshop_phone || "-"}
</td>
<td>
  {order.seller_id
    ? order.seller_email || "-"
    : order.bookshop_email || "-"}
</td>

<td>
  {distanceMap[order.order_id] ? `${distanceMap[order.order_id]} km` : "-"}
</td>


              <td>
                {order.status !== "completed" && order.status !== "cancelled" ? (
                 <>
                   <button
                          className="btn btn-success btn-sm me-2"
                          onClick={() => updateOrderStatus(order.order_id, "completed")}
                          disabled={updatingOrderId === order.id}
                        >
                          {updatingOrderId === order.id ? "Updating..." : "Mark as Bought"}
                        </button>
                        <button
                          className="btn btn-danger btn-sm mt-2"
                          onClick={() => updateOrderStatus(order.order_id, "cancelled")}
                          disabled={updatingOrderId === order.id}
                        >
                          {updatingOrderId === order.id ? "Updating..." : "Cancel"}
                        </button>
                 </>
                ) : (
                  <span
                    className={`text-${order.status === "completed" ? "success" : "danger"}`}
                  >
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
};

export default Dashboardbuyer;
