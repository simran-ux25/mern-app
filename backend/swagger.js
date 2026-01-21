// swagger.js
const swaggerJSDoc = require('swagger-jsdoc'); // ✅ this line was missing

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Banking API',
      version: '1.0.0',
      description: 'API for user registration and login',
    },
  },
  apis: ['./routes/*.js'], // adjust this to your route folder path
};

const swaggerSpec = swaggerJSDoc(options);
module.exports = swaggerSpec;
