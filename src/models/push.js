export default (sequelize, DataTypes) =>
  sequelize.define('Push', {
    id: { type: DataTypes.STRING, primaryKey: true },
    title: DataTypes.STRING,
    message: DataTypes.TEXT,
    screen: { type: DataTypes.STRING, defaultValue: '' },
    audience: { type: DataTypes.STRING, defaultValue: 'all' },
    userEmail: { type: DataTypes.STRING, defaultValue: '' },
    matched: { type: DataTypes.INTEGER, defaultValue: 0 },
  })
