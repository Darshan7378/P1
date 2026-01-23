import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Rent-a-Ride API Documentation',
      version: '1.0.0',
      description: 'API for car rental platform',
    },
  },
  apis: ['./routes/*.js'], // Points to your route files for docs
};

const specs = swaggerJsdoc(options);
export { specs, swaggerUi };