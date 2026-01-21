// 🔥 MUST BE FIRST — OpenTelemetry must load before everything else
require('dotenv').config();




const express = require('express');
const swaggerUi = require('swagger-ui-express');
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();
const port = process.env.PORT || 3000;

// DB
const db = require('./db');

// Swagger
const swaggerSpec = require('./swagger');

// ✅ Middlewares
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser()); // ⚡ must come before routes

// ✅ Routes
const userRoutes = require('./routes/users');
const accountRoutes = require('./routes/accounts');
const transactionRoutes = require('./routes/transactions');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const cardRoutes = require('./routes/cards');

app.use('/users', userRoutes);
app.use('/accounts', accountRoutes);
app.use('/transactions', transactionRoutes);
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/cards', cardRoutes);

app.get("/health", (req, res) => {
  logger.info("Health check hit");
  res.send("OK");
});

// ✅ Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ✅ Health check
app.get('/', (req, res) => res.send("👋 Horizon Bank API - Welcome!"));
app.get('/status', (req, res) =>
  res.status(200).json({ status: 'OK', uptime: process.uptime() })
);

// ✅ Error Handler — should always be *last*
app.use((err, req, res, next) => {
  console.error('🔥 Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

module.exports = app;