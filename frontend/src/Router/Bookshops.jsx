import React, { useEffect, useState } from 'react';
import axios from 'axios';

function Bookshops() {
  const [bookshops, setBookshops] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:8000/api/bookshops')
      .then(res => setBookshops(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h1>Bookshops List</h1>
     
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
        {bookshops.map(shop => (
          <div key={shop.id} style={{
            border: '1px solid #ccc',
            borderRadius: '8px',
            width: '280px',
            padding: '15px',
            boxShadow: '2px 2px 8px rgba(0,0,0,0.1)'
          }}>
            <img 
              src={shop.image} 
              alt={shop.name} 
              style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '6px' }} 
            />
            <h3>{shop.name}</h3>
            <p><strong>Owner:</strong> {shop.owner_name}</p>
            <p><strong>Phone:</strong> {shop.phone}</p>
            <p><strong>Email:</strong> {shop.email}</p>
            <p><strong>Location:</strong> {shop.location}</p>
            <p><strong>Coordinates:</strong> {shop.latitude}, {shop.longitude}</p>
            <p><small>Added on: {new Date(shop.created_at).toLocaleDateString()}</small></p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Bookshops;
