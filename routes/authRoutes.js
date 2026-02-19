const express = require('express');
const router = express.Router();
const bcrypt = require("bcrypt");
// const { loadAuthPage } = require('../controllers/authController');
const User = require('../models/Auth');

router.get('/', (req, res) => {
    res.render('auth'); 
});

router.get('/logout',(req , res)=>{
    req.session.destroy(()=>{
        res.redirect('/auth');
    });
});

router.post("/check-email", async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });

        if (user) {
            return res.json({ exists: true });
        } else {
            return res.json({ exists: false });
        }
    } catch (err) {
        console.log(err);
        res.json({ exists: false });
    }
});


router.post("/register", async (req, res) => {
    try {
        const { name, email, phone, userType, occupation, address, password ,shop_details } = req.body;

        const exists = await User.findOne({ email });
        if (exists) return res.json({ status: "error", msg: "User already exists!" });

        const hashPass = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            phone,
            userType,
            occupation: (userType === "vendor" || userType === "shopkeeper") ? occupation : "",
            address,
            shop_details,
            password: hashPass
        });

        await newUser.save();
        res.json({ status: "success", msg: "Registration successful!" });

    } catch (err) {
        console.log(err);
        res.json({ status: "error", msg: "Something went wrong" });
    }
});

// ------------------ LOGIN ------------------
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.json({ status: "error", msg: "Invalid email or password" });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.json({ status: "error", msg: "Invalid email or password" });

        if (user.userType === "customer") {

            req.session.user = user;
            return res.json({
                status: "success",
                redirect: "/customer"
            });
        }

        if (user.userType === "vendor" || user.userType === "shopkeeper") {
            req.session.user = user;
            return res.json({
                status: "success",
                redirect: "/vendor",
                user
            });
        }

        return res.json({
            status: "error",
            msg: "Invalid user type"
        });

    } catch (err) {
        console.log(err);
        res.json({ status: "error", msg: "Something went wrong" });
    }
});


module.exports = router;
