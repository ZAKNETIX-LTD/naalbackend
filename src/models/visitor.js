export default (sequelize, DataTypes) =>
  sequelize.define('Visitor', {
    id: { type: DataTypes.STRING, primaryKey: true },
    at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    channel: { type: DataTypes.STRING, defaultValue: 'web' },
    sector: { type: DataTypes.STRING, defaultValue: 'site' },
    page: DataTypes.STRING,
    identity: { type: DataTypes.STRING, defaultValue: 'guest' },
    name: { type: DataTypes.STRING, defaultValue: '' },
    email: { type: DataTypes.STRING, defaultValue: '' },
    country: { type: DataTypes.STRING, defaultValue: '' },
  })
