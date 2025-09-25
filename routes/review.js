const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const { validateReview, isLoggedIn, isReviewAuthor } = require("../middleware.js");
const reviewsController = require("../controllers/reviews.js");

// ✅ Add Review
router.post(
    "/",
    isLoggedIn,
    validateReview,
    wrapAsync(reviewsController.createReview)
);

// ✅ Delete Review
router.delete(
    "/:reviewId",
    isLoggedIn,
    isReviewAuthor,
    wrapAsync(reviewsController.deleteReview)
);

module.exports = router;
