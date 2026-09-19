export default (sequelize, DataTypes) =>
  sequelize.define('Payment', {
    id: { type: DataTypes.STRING, primaryKey: true },
    reference: DataTypes.STRING,
    status: DataTypes.STRING,
    amount: { type: DataTypes.FLOAT, defaultValue: 0 },
    email: DataTypes.STRING,
    bookingId: { type: DataTypes.STRING, defaultValue: '' },
  })
