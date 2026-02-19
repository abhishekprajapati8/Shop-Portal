const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      require : true
    },
     customer_id: {
      type: String,
      require : true
    },
    vendor_id: {
      type: String,
      require : true
    },
    order_id: {
      type: Number
    },
    items: {
      type: String
    },
    vendorName: {
      type: String,
      required: true
    },
    service: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    deliveryAddress: {
      type: String,
      required: true
    },
    deliveryTime: {
      type: Date,
      required: true
    },
    notes: {
      type: String
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending"
    },
    orderDate: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);


module.exports = mongoose.model("orders", orderSchema);