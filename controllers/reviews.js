const Listing = require("../models/listing");
const Review = require("../models/review");


module.exports.createReview = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }

    const newReview = new Review(req.body.review);
    newReview.author = req.user._id; // Assign author
    await newReview.save();

    listing.reviews.push(newReview);
    await listing.save();

    req.flash("success", "New review created");
    res.redirect(`/listings/${listing._id}`);
};

module.exports.deleteReview = async (req, res) => {
    const { id, reviewId } = req.params;

    const listing = await Listing.findById(id).populate("owner");
    const review = await Review.findById(reviewId);

    if (!review || !listing) {
        req.flash("error", "Review or listing not found");
        return res.redirect(`/listings/${id}`);
    }

    // Allow deletion if user is review author or listing owner
    const isAuthor = req.user._id.equals(review.author);
    const isListingOwner = listing.owner && req.user._id.equals(listing.owner._id);

    if (!isAuthor && !isListingOwner) {
        req.flash("error", "You are not author to delete this review");
        return res.redirect(`/listings/${id}`);
    }

    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    await Review.findByIdAndDelete(reviewId);

    req.flash("success", "Review deleted successfully");
    res.redirect(`/listings/${id}`);
};