const Listing = require("../models/listing.js");
const { cloudinary } = require("../cloudConfig.js");

/* -------------------- INDEX -------------------- */
module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
};

/* -------------------- NEW FORM -------------------- */
module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

/* -------------------- SHOW LISTING -------------------- */
module.exports.showListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({ path: "reviews", populate: { path: "author" } })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    res.render("listings/show.ejs", { listing });
};

/* -------------------- CREATE LISTING -------------------- */
module.exports.createListing = async (req, res) => {
    let url = req.file.path;
    let filename = req.file.filename;

    console.log(url, "..", filename); // 👀 check karo yaha
    console.log("Body:", req.body);

    if (!req.body.listing) {
        req.flash("error", "Listing data is required!");
        return res.redirect("/listings/new.ejs");
    }

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = { url, filename };

    // ✅ Cloudinary se file mila to save kar lo
    if (req.file) {
        newListing.image = {
            url: req.file.path,
            filename: req.file.filename,
        };
    }

    await newListing.save();
    req.flash("success", "New listing created successfully!");
    res.redirect(`/listings/${newListing._id}`);
};

/* -------------------- EDIT FORM -------------------- */
module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");


    res.render("listings/edit.ejs", { listing, originalImageUrl });
};





module.exports.updateListing = async (req, res) => {
    const { id } = req.params;


    // ✅ Correct way
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };


    // Update fields from form
    listing.set(req.body.listing);

    // If new image uploaded
    if (req.file) {
        if (listing.image && listing.image.filename) {
            await cloudinary.uploader.destroy(listing.image.filename);
        }
        listing.image = {
            url: req.file.path,
            filename: req.file.filename,
        };
    }

    await listing.save();

    req.flash("success", "Listing updated successfully!");
    res.redirect(`/listings/${listing._id}`);
};

















/* -------------------- UPDATE LISTING -------------------- */
module.exports.updateListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    // ✅ agar nayi image aayi hai to purani delete karke update karo
    if (req.file) {
        if (listing.image && listing.image.filename) {
            await cloudinary.uploader.destroy(listing.image.filename);
        }
        listing.image = {
            url: req.file.path,
            filename: req.file.filename,
        };
        await listing.save();
    }

    req.flash("success", "Listing updated successfully!");
    res.redirect(`/listings/${id}`);
};

/* -------------------- DELETE LISTING -------------------- */
module.exports.deleteListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findByIdAndDelete(id);

    // ✅ Cloudinary se image delete karo
    if (listing && listing.image && listing.image.filename) {
        await cloudinary.uploader.destroy(listing.image.filename);
    }

    req.flash("success", "Listing deleted successfully!");
    res.redirect("/listings");
};
