const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const StockIn = sequelize.define('StockIn', {
  StockInID:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  ItemName:        { type: DataTypes.STRING(150), allowNull: false },
  Description:     { type: DataTypes.TEXT },
  QuantityIn:      { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
  TotalQuantityIn: { type: DataTypes.INTEGER, defaultValue: 0 },
  SupplierName:    { type: DataTypes.STRING(150), allowNull: false },
  StockInDate:     { type: DataTypes.DATEONLY, allowNull: false },
  UserID:          { type: DataTypes.INTEGER, allowNull: false },
}, { tableName: 'StockIn', timestamps: true, createdAt: 'CreatedAt', updatedAt: false });

module.exports = StockIn;
