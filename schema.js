

// const Joi = require("joi");

// const listingSchema = Joi.object({
//     listing: Joi.object({
//         title: Joi.string().required(),
//         price: Joi.number().required().min(0),
//         location: Joi.string().required(),
//         description: Joi.string().required(),
//         country: Joi.string().required(),
//         image: Joi.string().allow("")  
//     }).required()
// });

// schema.js
const Joi = require("joi");

const listingSchema = Joi.object({
    title: Joi.string().required(),
    description: Joi.string().required(),
    price: Joi.number().min(0).required(),
    location: Joi.string().required(),
    country: Joi.string().required(),
    image: Joi.any()   // optional for multer/cloudinary
});


const reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().required().min(1).max(5),
        comment: Joi.string().required()
    }).required()
});

module.exports = { listingSchema, reviewSchema };
