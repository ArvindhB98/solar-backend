const readings = require("../models/readings");
const Reading = require("../models/readings");

const toNumber = (v) => v === undefined || v === null || v === "" ? undefined : Number(v)

const createReading = async(req, res) => {
    try{
        const {voltage, current, power, temp1, temp2, temp3} = req.body;
        const voltageNum = toNumber(voltage)
        const currentNum = toNumber(current)
        
        if(!Number(voltageNum) || !Number(currentNum)) {
            return res.status(400).json({ error : "Voltage and Current must be numbers"});
        }

        const powerNum = Number(toNumber(power)) ? toNumber(power) : (voltageNum * current).toFixed(3);

        const reading = await readings.create({
            voltage : voltageNum,
            current : currentNum,
            power : powerNum,
            temp1 : toNumber(temp1),
            temp2 : toNumber(temp2),
            temp3 : toNumber(temp3),
        });

        res.status(201).json(reading)
    } catch (err) {
        console.log(err)
        res.status(500).json({error : 'Server error'})
    }
}

const getLatestReading = async (req, res) => {
    try { 
        const reading = await readings.findOne().sort({createdAt : -1}).lean()
        res.json(reading)
    } catch (err) {
        console.log(err)
        res.status(500).json({error : 'Server error'})
    }
}

const getReadings = async (req, res) => {
    try {
        const limit = Math.min(parseInt(req.query.limit) || 50, 1000)
        const readingsList = await readings.find().sort({createdAt : -1}).limit(10).lean();
        res.json(readingsList.reverse())
    } catch(err) {
        console.log(err)
        res.status(500).json({error : "Server error"});
    }
}



module.exports = {createReading, getLatestReading, getReadings}