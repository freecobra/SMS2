const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = sequelize.define('User', {
  UserID:    { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  User_Name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  Password:  { type: DataTypes.STRING(255), allowNull: false },
  Role:      { type: DataTypes.ENUM('admin', 'staff'), defaultValue: 'staff' },
}, { tableName: 'Users', timestamps: true, createdAt: 'CreatedAt', updatedAt: false });

module.exports = User;
