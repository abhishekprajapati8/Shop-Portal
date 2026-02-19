const express = require('express');
const router = express.Router();
const auth = require("../middleware/auth");
const session = require('express-session');
const Shop = require('../models/Auth');
const Order = require('../models/Order')

router.get('/',auth,(req , res)=>{
    res.render("vendor",{user : req.session.user})
})

let PRODUCT_ID = 1;

router.post('/product_save', async (req, res) => {
  try {
    const newProduct = {
      id: PRODUCT_ID++,
      name: req.body.name,
      description: req.body.description,
      price: req.body.price,
      stock: req.body.stock,
      category: req.body.category
    };

    await Shop.updateOne(
      { _id: req.body.shop_id },
      { $push: { products: newProduct } } // ✅ single object push
    );

    res.json({ success: true, data: newProduct });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/product_delete', async (req, res) => {
    try {
        const { user_id, product_id } = req.body;

        if (!user_id || !product_id) {
            return res.status(400).json({
                success: false,
                message: 'user_id and product_id are required'
            });
        }

        const result = await Shop.updateOne(
            { _id: user_id },
            { $pull: { products: { id: Number(product_id) } } }
        );

        if (result.modifiedCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

router.put('/product_update', async (req, res) => {
    try {
        const { user_id, product_id, name, description, price, stock, category } = req.body;

        if (!user_id || !product_id) {
            return res.status(400).json({
                success: false,
                message: 'user_id and product_id are required'
            });
        }

        const result = await User.updateOne(
            { _id: user_id, "products.id": Number(product_id) },
            {
                $set: {
                    "products.$.name": name,
                    "products.$.description": description,
                    "products.$.price": price,
                    "products.$.stock": stock,
                    "products.$.category": category
                }
            }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            message: 'Product updated successfully'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

router.get("/get_orders/:vendor_id", async (req, res) => {
    try {
        const { vendor_id } = req.params;

        const orders = await Order.find({ vendor_id: vendor_id })
                                  .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Orders fetched successfully",
            data: orders
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

module.exports = router;
