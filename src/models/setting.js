export default (sequelize, DataTypes) =>
  sequelize.define('Setting', {
    key: { type: DataTypes.STRING, primaryKey: true },
    value: DataTypes.TEXT,
  })
