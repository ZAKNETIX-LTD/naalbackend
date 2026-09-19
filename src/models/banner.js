export default (sequelize, DataTypes) =>
  sequelize.define('Banner', {
    id: { type: DataTypes.STRING, primaryKey: true },
    title: DataTypes.STRING,
    image: DataTypes.TEXT,
    link: DataTypes.STRING,
    visible: { type: DataTypes.BOOLEAN, defaultValue: true },
    order: { type: DataTypes.INTEGER, defaultValue: 1 },
  })
