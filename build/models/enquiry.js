'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});

exports.default = function (sequelize, DataTypes) {
  return sequelize.define('Enquiry', {
    id: { type: DataTypes.STRING, primaryKey: true },
    name: DataTypes.STRING,
    email: DataTypes.STRING,
    phone: { type: DataTypes.STRING, defaultValue: '' },
    travellers: { type: DataTypes.INTEGER, defaultValue: 1 },
    packageId: { type: DataTypes.STRING, defaultValue: '' },
    packageName: { type: DataTypes.STRING, defaultValue: '' },
    message: DataTypes.TEXT,
    visaUploaded: { type: DataTypes.BOOLEAN, defaultValue: false },
    status: { type: DataTypes.STRING, defaultValue: 'pending' }
  });
};
//# sourceMappingURL=enquiry.js.map