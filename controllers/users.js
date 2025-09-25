
const passport = require("passport");
const User = require("../models/user");
const { saveRedirectUrl } = require("../middleware");

module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
};

module.exports.signup = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;
        const newUser = new User({ username, email });

        const registeredUser = await User.register(newUser, password);
        req.login(registeredUser, (err) => {
            if (err) return next(err);
            req.flash("success", "User registered successfully ✅");
            res.redirect("/listings");
        });

    } catch (err) {
        if (err.name === "UserExistsError") {
            req.flash("error", "User already exists ❌");
            return res.redirect("/signup");
        }
        console.error(err);
        req.flash("error", "Something went wrong on signup ❌");
        res.redirect("/signup");
    }
};

module.exports.renderLoginForm = (req, res) => {
    res.render("users/login.ejs");
};

module.exports.login = [

    (req, res, next) => {
        console.log("LOGIN BODY:", req.body);
        next();
    },
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true,
    }),
    (req, res) => {
        req.flash("success", "Welcome back, " + req.user.username + " 🎉");
        const redirectUrl = res.locals.redirectUrl || "/listings";
        res.redirect(redirectUrl);
    }
];

module.exports.logOut = (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        req.flash("success", "You have logged out successfully 👋");
        res.redirect("/listings");
    });
};

