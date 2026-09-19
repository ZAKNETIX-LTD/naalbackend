'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});

exports.default = function (sequelize, DataTypes) {
  return sequelize.define('Remark', {
    id: { type: DataTypes.STRING, primaryKey: true },
    bookingId: DataTypes.STRING,
    kind: { type: DataTypes.STRING, defaultValue: 'remark' },
    message: DataTypes.TEXT,
    actor: { type: DataTypes.STRING, defaultValue: 'desk' }
  });
};
//# sourceMappingURL=remark.js.map