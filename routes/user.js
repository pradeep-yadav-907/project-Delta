
// const express = require("express");
// const router = express.Router();
// const passport = require("passport");
// const User = require("../models/user.js");
// const { saveRedirectUrl } = require("../middleware.js");
// const usersController = required("../controllers/users.js");

// // Show signup form
// router.get("/signup", usersController.renderSignupForm);

// // Handle signup
// router.post("/signup", usersController.signup);

// // Show login form
// router.get("/login", usersController.renderLoginForm);

// // Handle login
// router.post( "/login",usersController.login);

// // Logout route
// router.get("/logout",usersController.logOut);

// module.exports = router;

const express = require("express");
const router = express.Router();
const passport = require("passport");
const User = require("../models/user.js");
const { saveRedirectUrl } = require("../middleware.js");
const usersController = require("../controllers/users.js");

router.route("/signup")
    .get(usersController.renderSignupForm)
    .post(usersController.signup);

// Logout route
router.get("/logout", usersController.logOut);


// Show login form
router.route("/login")
    .get(usersController.renderLoginForm)
    .post(saveRedirectUrl, usersController.login);


module.exports = router;
