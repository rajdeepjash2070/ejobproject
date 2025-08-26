import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Dashboardseller.css"
const Dashboardseller = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const sellerId = currentUser?.id;

  useEffect(() => {
    if (!sellerId) return;

    setLoading(true);
    axios
      .get(`http://localhost:8000/api/orders/details?sellerId=${sellerId}`)
      .then((res) => {
        setOrders(res.data);
      })
      .catch((err) => {
        console.error("Error fetching seller orders:", err);
      })
      .finally(() => setLoading(false));
  }, [sellerId]);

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


  if (loading) return <p>Loading your orders...</p>;
  if (!sellerId) return <p>Please log in to view your orders.</p>;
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
      <h2>Your Orders (Seller)</h2>

      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <table className="table table-bordered table-responsive">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Book Image</th>
              <th>Book Title</th>
              <th>Book Author</th>
              <th>Buyer / Bookshop Name</th>
              <th>Contact</th>
              <th>Location</th>
              <th>Sale Type</th>
              <th>Price</th>
              <th>Status</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const isBuyerOrder = order.bookshop_id === null;
              return (
                <tr key={order.id}>
                  <td>{order.order_id}</td>
                  <td>
                   
                      <img
                        src={order.book_images[0]}
                        style={{width:"160px",height:"auto"}}
                       
                      />
                   
                  </td>
                  <td>{order.book_title || "-"}</td>
                  <td>{order.book_author || "-"}</td>
                  <td>{isBuyerOrder ? order.buyer_name : order.bookshop_name}</td>
                  <td>{isBuyerOrder ? order.buyer_phone : order.bookshop_phone}</td>
                  <td>{isBuyerOrder ? order.buyer_location : order.bookshop_location}</td>
                  <td>{order.sale_type}</td>
                  <td>₹{order.price}</td>
                  <td>{order.status}</td>
                  <td>{new Date(order.order_created_at).toLocaleString()}</td>
                  <td>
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
                      <span
                        className={`text-${
                          order.status === "completed" ? "success" : "danger"
                        }`}
                      >
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
    </>
  );
};

export default Dashboardseller;
