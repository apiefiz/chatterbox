import React, { useState } from 'react';

const JoinScreen = ({ onJoin }) => {
  const [name, setName] = useState('');

  const handleJoin = (e) => {
    e.preventDefault();
    if (name.trim()) {
      onJoin(name.trim());
    }
  };

  return (
    <div className="bg-white p-8 rounded-lg shadow-md w-96">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Join Chat</h2>
      <form onSubmit={handleJoin} className="flex flex-col gap-4">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your username"
          className="border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <button
          type="submit"
          className="bg-blue-600 text-white p-3 rounded font-semibold hover:bg-blue-700 transition-colors"
        >
          Join
        </button>
      </form>
    </div>
  );
};

export default JoinScreen;
