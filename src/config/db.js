require('dotenv').config()
const mongoose = require("mongoose");

const connectToDB = async () => {
    try{
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongDB connected');
    } catch (err) {
        console.log(process.env.MONGODB_URI, "process")
        console.log('MongoDB connection failed', err.message);
        process.exit(1)
    }
};

module.exports = connectToDB 