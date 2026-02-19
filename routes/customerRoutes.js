const express = require('express');
const session = require('express-session');
const router = express.Router();
const auth = require("../middleware/auth");
const USERS = require("../models/Auth");
const Order = require('../models/Order');

router.get('/', auth, (req, res) => {
    res.render("customer", { user: req.session.user });
});

router.get('/available_vender', async (req , res)=>{
    try{
    const vendors = await USERS.find({userType : {$in : ["vendor" , "shopkeeper"]}})
                                .sort({ name : 1}).select("-password");;
     res.json({
        status : "success",
        data : vendors
     });   
      }catch(error){
        res.status(500).json({ status : "error" , message : error.message})
    }
})

router.get('/get_order_details', async (req , res)=>{
    try{ 
       const customer_id = req.query.customer_id;
        if(!customer_id){
          return res.status(400).json({
        success: false,
        message: "Invalid customer_id"
              });
        }
       const response =  await Order.find({customer_id});
       res.json({ status : "success" , data : response});

    }catch(error){
        res.status(500).json({ status : "error" , message : error.message})
    }
})

router.post('/orders', async (req, res) => {
    try {
        const order = new Order(req.body);

        if (!req.body.deliveryTime || isNaN(new Date(req.body.deliveryTime))) {
        return res.status(400).json({
        success: false,
        message: "Invalid deliveryTime format"
              });
        }

        await order.save();

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        console.error("Order save error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to place order"
        });
    }
});

router.delete('/cancel_order', async (req, res) => {
    try {
        const orderId = req.query.id;

        if (!orderId) {
            return res.status(400).send({
                status: "fail",
                message: "Order ID is required"
            });
        }

        const deletedOrder = await Order.findByIdAndDelete(orderId);

        if (!deletedOrder) {
            return res.status(404).send({
                status: "fail",
                message: "Order not found"
            });
        }

        res.send({
            status: "success",
            message: "Order cancelled successfully"
        });

    } catch (error) {
        console.error("CANCEL ORDER ERROR :: ", error);
        res.status(500).send({
            status: "fail",
            message: "Internal server error"
        });
    }
});

module.exports = router;
