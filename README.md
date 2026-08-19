# Chatterbox - Real-Time Chat Application

Chatterbox is a full-stack real-time chat application. It features a modern, responsive React frontend and a robust Spring Boot backend powered by WebSockets, allowing multiple users to connect, chat, and see real-time updates seamlessly.

## 🚀 Features

- **Real-Time Messaging**: Instant bidirectional communication using WebSockets and STOMP protocol.
- **User Presence**: Real-time notifications when users join or leave the chat.
- **Chat History**: In-memory database (H2) persists chat messages so new users can see previous conversations.
- **Responsive UI**: A clean, modern interface built with Tailwind CSS.

## 🛠️ Tech Stack

### Backend
- **Java 17**
- **Spring Boot 3.x**
- **Spring WebSocket & STOMP**
- **Spring Data JPA**
- **H2 In-Memory Database**
- **Maven**

### Frontend
- **React 18**
- **Vite** (Build Tool)
- **Tailwind CSS** (Styling)
- **@stomp/stompjs** (WebSocket Client)

---

## 📋 Prerequisites

Before running the application locally, ensure you have the following installed:
- [Java Development Kit (JDK) 17+](https://adoptium.net/)
- [Node.js (v18+)](https://nodejs.org/)
- [Maven](https://maven.apache.org/)

---

## 🏃‍♂️ How to Run

### 1. Start the Backend

The backend server runs on `http://localhost:8080`.

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Run the Spring Boot application using Maven:
   ```bash
   mvn spring-boot:run
   ```

*Note: The H2 database console is enabled and can be accessed at `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:chatdb`, User: `sa`, Password: `password`).*

### 2. Start the Frontend

The frontend development server runs on `http://localhost:5173`.

1. Open a new terminal window and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

### 3. Test the Application
1. Open your browser and navigate to `http://localhost:5173`.
2. Enter a username to join the chat.
3. Open a second browser tab (or window) with the same URL, join with a different username, and watch the real-time interaction!

---

## 🏗️ Architecture

### WebSocket Flow
1. **Connection**: The React client establishes a WebSocket connection to `ws://localhost:8080/ws`.
2. **Subscription**: The client subscribes to the STOMP topic `/topic/public` to listen for incoming messages.
3. **Sending Messages**: When a user types a message, it is sent to the backend destination `/app/chat.sendMessage`.
4. **Broadcasting**: The Spring Boot `ChatController` intercepts the message, saves it to the H2 database, and broadcasts it to all subscribers on `/topic/public`.

### REST API
- `GET /api/chat/history`: Fetches the 50 most recent chat messages (used to load history when a user initially joins).

## 📝 License

This project is licensed under the MIT License.
