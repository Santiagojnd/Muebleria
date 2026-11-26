const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    'muebleria_db',
    'root',
    '',
  {
    host: 'localhost',
    dialect: 'mysql',
    logging: false
  }
);

module.exports = sequelize;