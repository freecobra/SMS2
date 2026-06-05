const sequelize = require('../config/db');
const User    = require('./User');
const StockIn = require('./StockIn');
const StockOut = require('./StockOut');

// Associations
User.hasMany(StockIn,  { foreignKey: 'UserID', as: 'stockIns' });
StockIn.belongsTo(User, { foreignKey: 'UserID', as: 'recordedBy' });

User.hasMany(StockOut, { foreignKey: 'UserID', as: 'stockOuts' });
StockOut.belongsTo(User, { foreignKey: 'UserID', as: 'recordedBy' });

StockIn.hasMany(StockOut, { foreignKey: 'StockInID', as: 'stockOuts' });
StockOut.belongsTo(StockIn, { foreignKey: 'StockInID', as: 'item' });

module.exports = { sequelize, User, StockIn, StockOut };
