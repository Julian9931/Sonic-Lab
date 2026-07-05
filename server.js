{
  "name": "sonic-lab-backend",
  "version": "1.0.0",
  "description": "Auth + session backend for Sonic Lab (Google, Microsoft, Apple OAuth)",
  "main": "server.js",
  "type": "commonjs",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "express-session": "^1.18.0",
    "jsonwebtoken": "^9.0.2",
    "passport": "^0.7.0",
    "passport-google-oauth20": "^2.0.0",
    "passport-microsoft": "^2.1.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.4"
  }
}
