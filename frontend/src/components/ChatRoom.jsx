import React, { useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';

const ChatRoom = ({ username }) => {
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [stompClient, setStompClient] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Fetch initial chat history
    fetch('http://localhost:8080/api/chat/history')
      .then(res => res.json())
      .then(data => setMessages(data))
      .catch(err => console.error("Failed to fetch history", err));

    // Initialize STOMP client
    const client = new Client({
      brokerURL: 'ws://localhost:8080/ws', // WebSocket URL
      onConnect: () => {
        console.log('Connected to WebSocket');
        // Subscribe to the public topic
        client.subscribe('/topic/public', (message) => {
          const receivedMessage = JSON.parse(message.body);
          setMessages((prevMessages) => [...prevMessages, receivedMessage]);
        });

        // Tell your username to the server
        client.publish({
          destination: '/app/chat.addUser',
          body: JSON.stringify({ sender: username, type: 'JOIN' })
        });
      },
      onStompError: (frame) => {
        console.error('Broker reported error: ' + frame.headers['message']);
        console.error('Additional details: ' + frame.body);
      },
    });

    client.activate();
    setStompClient(client);

    return () => {
      if (client.active) {
        client.deactivate();
      }
    };
  }, [username]);

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (messageInput.trim() && stompClient && stompClient.active) {
      const chatMessage = {
        sender: username,
        content: messageInput,
        type: 'CHAT',
      };
      stompClient.publish({
        destination: '/app/chat.sendMessage',
        body: JSON.stringify(chatMessage)
      });
      setMessageInput('');
    }
  };

  return (
    <div className="w-full max-w-4xl bg-white rounded-lg shadow-lg flex flex-col h-[80vh]">
      <div className="bg-blue-600 text-white p-4 rounded-t-lg shadow">
        <h2 className="text-xl font-bold">Chatterbox - {username}</h2>
      </div>
      
      <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col gap-2">
        {messages.map((msg, index) => (
          <div key={index} className={`flex flex-col ${msg.type === 'JOIN' || msg.type === 'LEAVE' ? 'items-center' : (msg.sender === username ? 'items-end' : 'items-start')}`}>
            {msg.type === 'CHAT' ? (
              <div className={`max-w-[70%] p-3 rounded-lg ${msg.sender === username ? 'bg-blue-500 text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
                {msg.sender !== username && <span className="text-xs font-bold block mb-1">{msg.sender}</span>}
                <span>{msg.content}</span>
              </div>
            ) : (
              <div className="text-xs text-gray-500 bg-gray-200 px-3 py-1 rounded-full">
                {msg.sender} {msg.type === 'JOIN' ? 'joined' : 'left'} the chat
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t rounded-b-lg">
        <form onSubmit={sendMessage} className="flex gap-2">
          <input
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-2 rounded font-semibold hover:bg-blue-700 transition-colors"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatRoom;
