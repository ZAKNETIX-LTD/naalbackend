'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});

exports.default = function (sequelize, DataTypes) {
  return sequelize.define('Booking', {
    id: { type: DataTypes.STRING, primaryKey: true },
    reference: { type: DataTypes.STRING, unique: true },
    pnr: { type: DataTypes.STRING, defaultValue: '' },
    kind: { type: DataTypes.STRING, defaultValue: 'flight' },
    status: { type: DataTypes.STRING, defaultValue: 'confirmed' },
    paymentStatus: { type: DataTypes.STRING, defaultValue: 'unpaid' },
    customerName: DataTypes.STRING,
    email: DataTypes.STRING,
    phone: { type: DataTypes.STRING, defaultValue: '' },
    route: DataTypes.STRING,
    origin: DataTypes.STRING,
    destination: DataTypes.STRING,
    departDate: DataTypes.STRING,
    returnDate: { type: DataTypes.STRING, defaultValue: '' },
    cabin: { type: DataTypes.STRING, defaultValue: '' },
    amount: { type: DataTypes.FLOAT, defaultValue: 0 },
    currency: { type: DataTypes.STRING, defaultValue: 'NGN' },
    paymentRef: { type: DataTypes.STRING, defaultValue: '' },
    airline: { type: DataTypes.STRING, defaultValue: '' },
    orderId: { type: DataTypes.STRING, defaultValue: '' },
    ticketNumbers: { type: DataTypes.TEXT, defaultValue: '[]' },
    passengers: { type: DataTypes.TEXT, defaultValue: '[]' },
    notes: { type: DataTypes.TEXT, defaultValue: '' },
    lastSyncedAt: DataTypes.DATE,
    holdAndFly: { type: DataTypes.BOOLEAN, defaultValue: false },
    fareTotal: { type: DataTypes.FLOAT, defaultValue: 0 },
    amountPaid: { type: DataTypes.FLOAT, defaultValue: 0 },
    balanceDue: { type: DataTypes.FLOAT, defaultValue: 0 },
    refundStatus: { type: DataTypes.STRING, defaultValue: 'none' },
    paidAt: DataTypes.DATE
  });
};
//# sourceMappingURL=booking.js.map