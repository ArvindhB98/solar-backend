const readings = require("../models/readings");

const toNumber = (v) => v === undefined || v === null || v === "" ? undefined : Number(v)

const getLimit = (req, fallback = 10) =>
    Math.min(Math.max(parseInt(req.query.limit) || fallback, 1), 1000)

const createReading = async (req, res) => {
    try {
        const { voltage, current, power, temp1 } = req.body;
        const voltageNum = toNumber(voltage)
        const currentNum = toNumber(current)

        // 0 is a valid reading (for example 0 mA at night), only reject missing or non-numeric values
        if (!Number.isFinite(voltageNum) || !Number.isFinite(currentNum)) {
            return res.status(400).json({ error: "Voltage and Current must be numbers" });
        }

        const powerValue = toNumber(power)
        const powerNum = Number.isFinite(powerValue) ? powerValue : voltageNum * currentNum

        const tempValue = toNumber(temp1)

        const reading = await readings.create({
            voltage: voltageNum,
            current: currentNum,
            power: powerNum,
            temp1: Number.isFinite(tempValue) ? tempValue : undefined,
        });

        res.status(201).json(reading)
    } catch (err) {
        console.log(err)
        res.status(500).json({ error: 'Server error' })
    }
}

const getLatestReading = async (req, res) => {
    try {
        const reading = await readings.findOne().sort({ createdAt: -1 }).lean()
        res.json(reading)
    } catch (err) {
        console.log(err)
        res.status(500).json({ error: 'Server error' })
    }
}

const getReadings = async (req, res) => {
    try {
        const limit = getLimit(req, 50)
        const readingsList = await readings.find().sort({ createdAt: -1 }).limit(limit).lean();
        res.json(readingsList.reverse())
    } catch (err) {
        console.log(err)
        res.status(500).json({ error: "Server error" });
    }
}

const getVoltageCurrent = async (req, res) => {
    try {
        const limit = getLimit(req)

        const readingsList = await readings.find()
            .select("voltage current createdAt")
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        const chartData = readingsList.reverse().map((reading) => ({
            timestamp: reading.createdAt,
            voltage: reading.voltage,
            current: reading.current / 1000, // mA to A
        }));

        res.json({
            count: chartData.length,
            data: chartData,
        });

    } catch (err) {
        console.log(err);

        res.status(500).json({
            error: "Could not retrieve voltage and current chart data",
        });
    }
};

// GET /api/readings/temperature?limit=10
const getTemperature = async (req, res) => {
    try {
        const limit = getLimit(req)

        const readingsList = await readings.find()
            .select("temp1 createdAt")
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        const chartData = readingsList.reverse().map((reading) => ({
            timestamp: reading.createdAt,
            temperature: reading.temp1 ?? null,
        }));

        res.json({
            count: chartData.length,
            data: chartData,
        });

    } catch (err) {
        console.log(err);

        res.status(500).json({
            error: "Could not retrieve temperature chart data",
        });
    }
};

const getStatistics = async (req, res) => {
    try {
        const statistics = await readings.aggregate([
            {
                $group: {
                    _id: null,

                    voltageMin: { $min: "$voltage" },
                    voltageMax: { $max: "$voltage" },
                    voltageAvg: { $avg: "$voltage" },

                    currentMin: { $min: { $divide: ["$current", 1000] } },
                    currentMax: { $max: { $divide: ["$current", 1000] } },
                    currentAvg: { $avg: { $divide: ["$current", 1000] } },

                    powerMin: { $min: { $divide: ["$power", 1000] } },
                    powerMax: { $max: { $divide: ["$power", 1000] } },
                    powerAvg: { $avg: { $divide: ["$power", 1000] } },

                    tempMin: { $min: "$temp1" },
                    tempMax: { $max: "$temp1" },
                    tempAvg: { $avg: "$temp1" },
                },
            },

            {
                $project: {
                    _id: 0,

                    voltage: { min: "$voltageMin", max: "$voltageMax", avg: "$voltageAvg" },
                    current: { min: "$currentMin", max: "$currentMax", avg: "$currentAvg" },
                    power: { min: "$powerMin", max: "$powerMax", avg: "$powerAvg" },
                    temperature: { min: "$tempMin", max: "$tempMax", avg: "$tempAvg" },
                },
            },
        ]);

        if (statistics.length === 0) {
            return res.json({
                message: "No sensor readings available",
                data: null,
            });
        }

        res.json({
            message: "Statistical summary retrieved successfully",
            data: statistics[0],
        });

    } catch (err) {
        console.log(err);

        res.status(500).json({
            error: "Could not calculate statistical summary",
        });
    }
};

module.exports = { createReading, getLatestReading, getReadings, getVoltageCurrent, getTemperature, getStatistics }
