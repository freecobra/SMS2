const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const StockOut = sequelize.define('StockOut', {
  StockOutID:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  StockInID:        { type: DataTypes.INTEGER, allowNull: false },
  QuantityOut:      { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
  TotalQuantityOut: { type: DataTypes.INTEGER, defaultValue: 0 },
  StockOutDate:     { type: DataTypes.DATEONLY, allowNull: false },
  UserID:           { type: DataTypes.INTEGER, allowNull: false },
}, { tableName: 'StockOut', timestamps: true, createdAt: 'CreatedAt', updatedAt: false });

module.exports = StockOut;
