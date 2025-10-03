import React from 'react';

const DebugAuth = () => {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');

  return (
    <div style={{ background: '#f8f9fa', padding: '10px', margin: '10px', border: '1px solid #ddd' }}>
      <h4>Auth Debug Info:</h4>
      <p>Token: {token ? 'Present' : 'Missing'}</p>
      <p>User: {user ? 'Present' : 'Missing'}</p>
      {user && <p>User ID: {JSON.parse(user).id}</p>}
      <button onClick={() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.reload();
      }}>
        Clear Auth & Reload
      </button>
    </div>
  );
};

export default DebugAuth;