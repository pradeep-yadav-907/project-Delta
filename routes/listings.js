const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

// ===================
// Index & Create
// ===================
router.route("/")
    .get(wrapAsync(listingController.index)) // Show all listings
    .post(
        isLoggedIn,
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingController.createListing) // Create listing
    );

// ===================
// New Form
// ===================
router.get("/new", isLoggedIn, listingController.renderNewForm);

// ===================
// Show / Update / Delete
// ===================
router.route("/:id")
    .get(wrapAsync(listingController.showListing)) // Show one listing
    .put(
        isLoggedIn,
        isOwner,

        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingController.updateListing) // Update listing
    )
    .delete(
        isLoggedIn,
        isOwner,
        wrapAsync(listingController.deleteListing) // Delete listing
    );

// ===================
// Edit Form
// ===================
router.get(
    "/:id/edit",
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.renderEditForm) // ✅ ab async hoga to wrapAsync use karo
);

module.exports = router;

