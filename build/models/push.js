'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});

exports.default = function (sequelize, DataTypes) {
  return sequelize.define('Push', {
    id: { type: DataTypes.STRING, primaryKey: true },
    title: DataTypes.STRING,
    message: DataTypes.TEXT,
    screen: { type: DataTypes.STRING, defaultValue: '' },
    audience: { type: DataTypes.STRING, defaultValue: 'all' },
    userEmail: { type: DataTypes.STRING, defaultValue: '' },
    matched: { type: DataTypes.INTEGER, defaultValue: 0 }
  });
};
//# sourceMappingURL=push.js.map