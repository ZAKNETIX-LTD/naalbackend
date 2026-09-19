'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});

exports.default = function (sequelize, DataTypes) {
  return sequelize.define('Banner', {
    id: { type: DataTypes.STRING, primaryKey: true },
    title: DataTypes.STRING,
    image: DataTypes.TEXT,
    link: DataTypes.STRING,
    visible: { type: DataTypes.BOOLEAN, defaultValue: true },
    order: { type: DataTypes.INTEGER, defaultValue: 1 }
  });
};
//# sourceMappingURL=banner.js.map