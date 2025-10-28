## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` file:

```bash
PORT=3000
MONGODB_URI=mongodb://localhost:27017/chat-app
JWT_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
```

3. Ensure MongoDB is running

4. Start development server:

```bash
npm run dev
```

Production build:

```bash
npm run build
npm start
```

## API Endpoints

**Auth:**

- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login

**Rooms:**

- `GET /api/rooms` - Get available rooms
- `POST /api/rooms` - Create room
- `GET /api/rooms/:roomId/messages` - Get messages

**Health:**

- `GET /api/health` - Server status

## Socket.IO Events

**Client → Server:**

- `send-message`
- `typing`
- `join-room`
- `leave-room`
- `message-read`

**Server → Client:**

- `new-message`
- `user-typing`
- `user-joined-room`
- `user-left-room`
- `message-read`
- `user-online`
- `user-offline`
- `error`

## Testing

Open `public/index.html` in browser to test Socket.IO connection.
