'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});

exports.default = function (sequelize, DataTypes) {
  return sequelize.define('Lead', {
    id: { type: DataTypes.STRING, primaryKey: true },
    stage: { type: DataTypes.STRING, defaultValue: 'started' },
    name: DataTypes.STRING,
    email: DataTypes.STRING,
    phone: { type: DataTypes.STRING, defaultValue: '' },
    detail: { type: DataTypes.STRING, defaultValue: '' },
    amount: { type: DataTypes.FLOAT, defaultValue: 0 }
  });
};
//# sourceMappingURL=lead.js.map