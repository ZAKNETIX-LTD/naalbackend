export default (sequelize, DataTypes) =>
  sequelize.define('Lead', {
    id: { type: DataTypes.STRING, primaryKey: true },
    stage: { type: DataTypes.STRING, defaultValue: 'started' },
    name: DataTypes.STRING,
    email: DataTypes.STRING,
    phone: { type: DataTypes.STRING, defaultValue: '' },
    detail: { type: DataTypes.STRING, defaultValue: '' },
    amount: { type: DataTypes.FLOAT, defaultValue: 0 },
  })
