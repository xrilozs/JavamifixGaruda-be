import dotenv from 'dotenv';
import { Sequelize } from 'sequelize-typescript';
import path from 'path';
import 'reflect-metadata';

// Import models
import { CustomerModel } from './models/CustomersModel';
import { EsimRedemptionModel } from './models/EsimRedemptionsModel';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, `../../.env.${process.env.NODE_ENV}`) });

// Create Sequelize instance with sequelize-typescript
const sequelize = new Sequelize({
  database: process.env.DB_NAME || 'javamifi_garuda_db',
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || 'root',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  dialect: 'mysql',
  models: [CustomerModel, EsimRedemptionModel], // Register all models
  define: {
    freezeTableName: true, // disable plurals name on table
  },
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

export default sequelize; 