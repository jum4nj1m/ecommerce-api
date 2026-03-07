const express = require('express');
const userController = require('../controllers/user');
const { verify, verifyAdmin } = require('../auth');
// const passport = require('passport');

const router = express.Router();


router.post("/register", userController.registerUser);

router.post("/login", userController.loginUser);

router.get("/details", verify, userController.getUserProfile);

router.patch("/:id/set-as-admin", verify, verifyAdmin, userController.adminUser);

router.patch("/update-password", verify, userController.updateUserPassword);


module.exports = router;
