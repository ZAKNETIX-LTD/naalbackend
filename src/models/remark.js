export default (sequelize, DataTypes) =>
  sequelize.define('Remark', {
    id: { type: DataTypes.STRING, primaryKey: true },
    bookingId: DataTypes.STRING,
    kind: { type: DataTypes.STRING, defaultValue: 'remark' },
    message: DataTypes.TEXT,
    actor: { type: DataTypes.STRING, defaultValue: 'desk' },
  })
