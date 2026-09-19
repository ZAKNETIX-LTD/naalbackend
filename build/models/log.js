'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});

exports.default = function (sequelize, DataTypes) {
  return sequelize.define('Log', {
    id: { type: DataTypes.STRING, primaryKey: true },
    type: { type: DataTypes.STRING, defaultValue: 'system' },
    severity: { type: DataTypes.STRING, defaultValue: 'info' },
    message: DataTypes.TEXT,
    actor: { type: DataTypes.STRING, defaultValue: 'system' }
  });
};
//# sourceMappingURL=log.js.map