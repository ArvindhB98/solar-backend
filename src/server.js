require('dotenv').config();
const app = require("./app")
const connectToDB = require("./config/db")

const PORT = process.env.PORT || 3000;

connectToDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on Port: ${PORT}`)
    });
})

