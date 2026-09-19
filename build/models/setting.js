'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});

exports.default = function (sequelize, DataTypes) {
  return sequelize.define('Setting', {
    key: { type: DataTypes.STRING, primaryKey: true },
    value: DataTypes.TEXT
  });
};
//# sourceMappingURL=setting.js.map