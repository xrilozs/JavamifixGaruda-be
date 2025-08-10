# Digitravel API Partner

API Partner service for Digitravel built with Express.js

## Description
REST API service for Digitravel partners, handling orders, products, and client management.

## Installation
```bash
npm install
```

## Environment Variables
Create `.env.development` file in root directory for development mode:
```env
NODE_ENV=development
# Add other required env variables
```

## Available Scripts

### Development
```bash
npm start
```
Runs the app in development mode with nodemon

### Production
```bash
npm run start-prod
```
Runs the app in production mode

### PM2 Process Management
```bash
# Start application
npm run pm2:start

# Stop application
npm run pm2:stop

# Restart application
npm run pm2:restart

# View logs
npm run pm2:logs

# Monitor application
npm run pm2:monitor
```

## Dependencies
- express: Web framework
- sequelize: ORM for MySQL
- mysql2: MySQL client
- axios: HTTP client
- bcrypt: Password hashing
- jsonwebtoken: JWT authentication
- cors: CORS middleware
- dotenv: Environment variables
- express-rate-limit: Rate limiting
- helmet: Security headers
- morgan: HTTP request logger
- nodemailer: Email service
- validator: Input validation

## Dev Dependencies
- cross-env: Cross-platform environment variables
- nodemon: Development server with auto-reload

## Author
Fajar RH (XRILOZS)

## License
ISC
