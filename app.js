if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

const express = require("express");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const path = require("path");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

const ExpressError = require("./utils/ExpressError.js");
const User = require("./models/user.js");

// Routers
const reviewRouter = require("./routes/review.js");
const listingRouter = require("./routes/listings.js");
const userRouter = require("./routes/user.js");

const app = express();
//|| "mongodb://127.0.0.1:27017/wonderlust_airbnb"
const dbUrl = process.env.ATLASDB_URL;

// -------------------- DB Connection --------------------
async function main() {
    try {
        await mongoose.connect(dbUrl);
        console.log("✅ MongoDB Connected");
    } catch (err) {
        console.error("❌ DB Connection Error:", err.message);
    }
}
main();

// -------------------- Middleware --------------------
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));

// -------------------- Session Store --------------------
const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET || "thisshouldbeabettersecret",
    },
    touchAfter: 24 * 3600, // update session only once a day
});

store.on("error", (err) => {
    console.error("❌ SESSION STORE ERROR:", err);
});

const sessionOptions = {
    store,
    secret: process.env.SECRET || "thisshouldbeabettersecret",
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7, // 1 week
        maxAge: 1000 * 60 * 60 * 24 * 7,
        httpOnly: true,
    },
};

app.use(session(sessionOptions));
app.use(flash());

// -------------------- Passport --------------------
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// -------------------- Flash + Current User --------------------
app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});

// -------------------- Routes --------------------
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

// -------------------- 404 Handler --------------------
app.all("/listings", (req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});

// -------------------- Error Handler --------------------
app.use((err, req, res, next) => {
    console.error("🔥 Error stack:", err);
    const { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render("error", { message, statusCode });
});

// -------------------- Start Server --------------------
app.listen(8080, () => {
    console.log("🚀 Server is running on port 8080");
});

