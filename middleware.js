const Listing = require("./models/listing");
const ExpressError = require("./utils/ExpressError.js");
const Review = require("./models/review");
// const { listingSchema, reviewSchema } = require("./models/listing.js");
const { listingSchema, reviewSchema } = require("./schema.js");
// ✅ Check if user is logged in
module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        // Save the original URL (so user can be redirected after login)
        req.session.redirectUrl = req.originalUrl;

        // Flash error message
        req.flash("error", "You must be logged in to access this page!");

        // Important: return karo taki aage ka code execute na ho
        return res.redirect("/login");
    }
    next();
};

// ✅ Save redirectUrl into locals (so it can be used in templates/controllers)
module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

module.exports.isOwner = async (req, res, next) => {
    const { id } = req.params;
    let listing = await Listing.findById(id);
    if (!listing.owner.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not the owner of this listing");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

module.exports.validateListing = (req, res, next) => {
    console.log("Validating listing:", req.body); // 👀 debug
    const { error } = listingSchema.validate(req.body.listing);
    if (error) {
        const errMsg = error.details.map(el => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    }
    next();
};

module.exports.validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);
    if (error) {
        const errMsg = error.details.map(el => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    }
    next();
};

module.exports.isReviewAuthor = async (req, res, next) => {
    const { reviewId } = req.params;
    const review = await Review.findById(reviewId);
    if (!review) {
        req.flash("error", "Review not found");
        return res.redirect("back");
    }

    if (!req.user._id.equals(review.author)) {
        req.flash("error", "You are not authorized to delete this review");
        return res.redirect("back");
    }

    next();
};




// const Listing = require("./models/listing");
// const Review = require("./models/review");
// const ExpressError = require("./utils/ExpressError");
// const { listingSchema, reviewSchema } = require("./schema.js");

// // ----------------- Check if user is logged in -----------------
// module.exports.isLoggedIn = (req, res, next) => {
//     if (!req.isAuthenticated()) {
//         req.session.redirectUrl = req.originalUrl;
//         req.flash("error", "You must be logged in to access this page!");
//         return res.redirect("/login");
//     }
//     next();
// };

// // ----------------- Save redirectUrl -----------------
// module.exports.saveRedirectUrl = (req, res, next) => {
//     if (req.session.redirectUrl) {
//         res.locals.redirectUrl = req.session.redirectUrl;
//     }
//     next();
// };

// // ----------------- Check if current user is the owner -----------------
// module.exports.isOwner = async (req, res, next) => {
//     const { id } = req.params;
//     const listing = await Listing.findById(id);

//     if (!listing) {
//         req.flash("error", "Listing not found");
//         return res.redirect("/listings");
//     }

//     if (!res.locals.currUser || !listing.owner.equals(res.locals.currUser._id)) {
//         req.flash("error", "You are not the owner of this listing");
//         return res.redirect(`/listings/${id}`);
//     }

//     next();
// };

// // ----------------- Validate Listing -----------------
// module.exports.validateListing = (req, res, next) => {
//     console.log("Validating listing:", req.body);

//     // Support multipart form (file upload)
//     const bodyToValidate = req.body.listing || req.body;

//     if (!bodyToValidate || Object.keys(bodyToValidate).length === 0) {
//         throw new ExpressError(400, "Listing data is required");
//     }

//     const { error } = listingSchema.validate(bodyToValidate);
//     if (error) {
//         const errMsg = error.details.map(el => el.message).join(", ");
//         throw new ExpressError(errMsg, 400);
//     }

//     next();
// };

// // ----------------- Validate Review -----------------
// module.exports.validateReview = (req, res, next) => {
//     const { error } = reviewSchema.validate(req.body);
//     if (error) {
//         const errMsg = error.details.map(el => el.message).join(", ");
//         throw new ExpressError(errMsg, 400);
//     }
//     next();
// };

// // ----------------- Check if user is author of the review -----------------
// module.exports.isReviewAuthor = async (req, res, next) => {
//     const { reviewId } = req.params;
//     const review = await Review.findById(reviewId);

//     if (!review) {
//         req.flash("error", "Review not found");
//         return res.redirect("back");
//     }

//     if (!req.user._id.equals(review.author)) {
//         req.flash("error", "You are not authorized to delete this review");
//         return res.redirect("back");
//     }

//     next();
// };













