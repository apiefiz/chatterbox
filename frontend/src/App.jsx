import React, { useState } from 'react';
import JoinScreen from './components/JoinScreen';
import ChatRoom from './components/ChatRoom';

function App() {
  const [username, setUsername] = useState('');

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      {!username ? (
        <JoinScreen onJoin={setUsername} />
      ) : (
        <ChatRoom username={username} />
      )}
    </div>
  );
}

export default App;
