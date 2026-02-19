const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    userType: { type: String, required: true },  
    occupation: { type: String, default: "" },
    address: { type: String, required: true },
    password: { type: String, required: true },
    shop_details: {
        type: Object,
        default: undefined
    },
 products: {
    type: [
      {
        id: { type: Number, required: true },
        name: { type: String, required: true },
        description: { type: String },
        price: { type: Number, required: true },
        stock: { type: Number, required: true },
        category: { type: String }
      }
    ],
    default: []
  }


}, { timestamps: true , minimize : true });

module.exports = mongoose.model("User", userSchema);
