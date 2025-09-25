const Listing = require("../models/listing");
const Review = require("../models/review");

/* -------------------- CREATE REVIEW -------------------- */
module.exports.createReview = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }

    const newReview = new Review(req.body.review);
    newReview.author = req.user._id;
    await newReview.save();

    listing.reviews.push(newReview);
    await listing.save();

    req.flash("success", "New review created");
    res.redirect(`/listings/${listing._id}`);
};

/* -------------------- DELETE REVIEW -------------------- */
module.exports.deleteReview = async (req, res) => {
    const { id, reviewId } = req.params;
    const listing = await Listing.findById(id);
    const review = await Review.findById(reviewId);

    if (!listing || !review) {
        req.flash("error", "Listing or review not found");
        return res.redirect(`/listings/${id}`);
    }

    const isAuthor = req.user._id.equals(review.author);
    const isListingOwner = listing.owner && req.user._id.equals(listing.owner);

    if (!isAuthor && !isListingOwner) {
        req.flash("error", "You are not authorized to delete this review");
        return res.redirect(`/listings/${id}`);
    }

    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    await Review.findByIdAndDelete(reviewId);

    req.flash("success", "Review deleted successfully");
    res.redirect(`/listings/${id}`);
};
