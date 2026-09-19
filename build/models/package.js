'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});

exports.default = function (sequelize, DataTypes) {
  return sequelize.define('Package', {
    id: { type: DataTypes.STRING, primaryKey: true },
    title: DataTypes.STRING,
    location: DataTypes.STRING,
    tier: { type: DataTypes.STRING, defaultValue: 'economy' },
    price: { type: DataTypes.FLOAT, defaultValue: 0 },
    duration: DataTypes.STRING,
    nights: { type: DataTypes.INTEGER, defaultValue: 10 },
    flightsIncluded: { type: DataTypes.BOOLEAN, defaultValue: true },
    includes: { type: DataTypes.TEXT, defaultValue: '[]' },
    hotelInfo: { type: DataTypes.TEXT, defaultValue: '' },
    description: { type: DataTypes.TEXT, defaultValue: '' },
    image: { type: DataTypes.TEXT, defaultValue: '' },
    active: { type: DataTypes.BOOLEAN, defaultValue: true },
    recommended: { type: DataTypes.BOOLEAN, defaultValue: false },
    origins: { type: DataTypes.TEXT, defaultValue: '["LOS","ABV","KAN","PHC"]' },
    makkahNights: { type: DataTypes.INTEGER, defaultValue: 0 },
    madinahNights: { type: DataTypes.INTEGER, defaultValue: 0 },
    stars: { type: DataTypes.INTEGER, defaultValue: 3 }
  }, { tableName: 'umrah_packages' });
};
//# sourceMappingURL=package.js.map