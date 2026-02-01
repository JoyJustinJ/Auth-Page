# AuthScreen - Authentication System

A beautiful authentication screen with a fully functional backend, featuring a black and gold theme with custom cursor effects.

## Features

- ✨ Modern UI with black and gold theme
- 🎨 Custom animated cursor with glitter effect
- 🔐 Secure user authentication (registration & login)
- 🔒 Password hashing with bcrypt
- 📦 Session management
- 💾 SQLite database
- 🎯 Form validation
- 📱 Responsive design

## Tech Stack

**Frontend:**
- HTML5
- CSS3 (Custom animations)
- JavaScript (Vanilla)
- GSAP for animations

**Backend:**
- Node.js
- Express.js
- SQLite (better-sqlite3)
- bcrypt for password hashing
- express-session for session management

## Installation

1. **Install Node.js** (if not already installed)
   - Download from [nodejs.org](https://nodejs.org/)

2. **Install dependencies:**
   ```bash
   npm install
   ```

## Running the Application

1. **Start the server:**
   ```bash
   npm start
   ```

2. **Open your browser:**
   - Navigate to `http://localhost:3000`

3. **The server will automatically:**
   - Create the SQLite database
   - Set up the users table
   - Serve the application

## Usage

### Registration
1. Click "Sign Up" on the login screen
2. Enter username, email, and password
3. Submit the form
4. You'll be automatically logged in and redirected to the dashboard

### Login
1. Enter your username and password
2. Click "Login"
3. You'll be redirected to the dashboard

### Logout
- Click the "Logout" button on the dashboard

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/register` | Register a new user |
| POST | `/api/login` | Login with credentials |
| POST | `/api/logout` | Logout current user |
| GET | `/api/check-session` | Check if user is logged in |

## Security Features

- ✅ Password hashing with bcrypt (10 rounds)
- ✅ Session-based authentication
- ✅ Input validation
- ✅ SQL injection prevention (parameterized queries)
- ✅ Secure session cookies

## File Structure

```
AuthScreen/
├── index.html          # Login/Register page
├── dashboard.html      # User dashboard
├── style.css          # Main styles
├── cursor.css         # Custom cursor styles
├── cursor.js          # Cursor functionality
├── style.js           # UI animations
├── auth.js            # Frontend auth logic
├── server.js          # Express server
├── database.js        # Database functions
├── package.json       # Dependencies
├── .gitignore         # Git ignore rules
└── users.db           # SQLite database (created automatically)
```

## Customization

### Change Port
Edit `server.js`:
```javascript
const PORT = 3000; // Change to your preferred port
```

### Session Secret
Edit `server.js`:
```javascript
secret: 'your-secret-key-change-this-in-production'
```

### Database Location
Edit `database.js`:
```javascript
const db = new Database(path.join(__dirname, 'users.db'));
```

## Development

- The server runs on port 3000 by default
- Database is created automatically on first run
- Sessions expire after 24 hours of inactivity

## Production Deployment

For production deployment:

1. Change session secret in `server.js`
2. Set `secure: true` in session cookie options (requires HTTPS)
3. Consider using a production database (PostgreSQL, MySQL)
4. Add environment variables for sensitive data
5. Implement rate limiting
6. Add CSRF protection

## Credits

Made by **JKJUSTIN**

## License

MIT License
