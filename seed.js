const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const initData = require("./init/data.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wonderlust_airbnb";

async function main() {
    await mongoose.connect(MONGO_URL);
    console.log("✅ MongoDB Connected");
}

const seedDB = async () => {
    await Listing.deleteMany({});
    console.log("🗑 Old data deleted");

    const dataWithOwner = initData.data.map((obj) => ({
        ...obj,
        owner: "68b900014a5c39f1a7bbc784", // 👈 yaha apna User _id daalo
    }));

    await Listing.insertMany(dataWithOwner);
    console.log("🌱 Data seeded with owner ✅");
};

main().then(() => seedDB().then(() => mongoose.connection.close()));
