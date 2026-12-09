const express = require('express')
const cors = require('cors')

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/readings', require('./routes/readingRoutes'))

app.get('/health', (req, res) =>{ 
    res.json({ ok : true});
})

module.exports = app;