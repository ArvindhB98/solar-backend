const readings = require("../models/readings");
const Reading = require("../models/readings");

const toNumber = (v) => v === undefined || v === null || v === "" ? undefined : Number(v)

const createReading = async (req, res) => {
    try {
        const { voltage, current, power, temp1, temp2, temp3 } = req.body;
        const voltageNum = toNumber(voltage)
        const currentNum = toNumber(current)

        if (!Number(voltageNum) || !Number(currentNum)) {
            return res.status(400).json({ error: "Voltage and Current must be numbers" });
        }

        const powerNum = Number(toNumber(power)) ? toNumber(power) : (voltageNum * current).toFixed(3);

        const reading = await readings.create({
            voltage: voltageNum,
            current: currentNum,
            power: powerNum,
            temp1: toNumber(temp1),
            temp2: toNumber(temp2),
            temp3: toNumber(temp3),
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
        const limit = Math.min(parseInt(req.query.limit) || 50, 1000)
        const readingsList = await readings.find().sort({ createdAt: -1 }).limit(10).lean();
        res.json(readingsList.reverse())
    } catch (err) {
        console.log(err)
        res.status(500).json({ error: "Server error" });
    }
}

const getVoltageCurrent = async (req, res) => {
    try {
        const limit = Math.min(
            Math.max(parseInt(req.query.limit) || 10, 1),
            1000
        );

        const readingsList = await readings.find()
            .select("voltage current createdAt")
            .sort({ createdAt: -1 })
            .limit(10)
            .lean();

        const chartData = readingsList.reverse().map((reading) => ({
            timestamp: reading.createdAt,
            voltage: reading.voltage,
            current: reading.current / 1000,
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

const getStatistics = async (req, res) => {
    try {
        const statistics = await readings.aggregate([

            {
                $group: {
                    _id: null,

                    voltageMin: { $min: "$voltage" },
                    voltageMax: { $max: "$voltage" },
                    voltageAvg: { $avg: "$voltage" },

                    currentMin: {
                        $min: { $divide: ["$current", 1000] },
                    },
                    currentMax: {
                        $max: { $divide: ["$current", 1000] },
                    },
                    currentAvg: {
                        $avg: { $divide: ["$current", 1000] },
                    },

                    powerMin: {
                        $min: { $divide: ["$power", 1000] },
                    },
                    powerMax: {
                        $max: { $divide: ["$power", 1000] },
                    },
                    powerAvg: {
                        $avg: { $divide: ["$power", 1000] },
                    },

                    temp1Min: { $min: "$temp1" },
                    temp1Max: { $max: "$temp1" },
                    temp1Avg: { $avg: "$temp1" },

                    temp2Min: { $min: "$temp2" },
                    temp2Max: { $max: "$temp2" },
                    temp2Avg: { $avg: "$temp2" },
                },
            },

            {
                $project: {
                    _id: 0,

                    voltage: {
                        min: "$voltageMin",
                        max: "$voltageMax",
                        avg: "$voltageAvg",
                    },

                    current: {
                        min: "$currentMin",
                        max: "$currentMax",
                        avg: "$currentAvg",
                    },

                    power: {
                        min: "$powerMin",
                        max: "$powerMax",
                        avg: "$powerAvg",
                    },

                    temperature1: {
                        min: "$temp1Min",
                        max: "$temp1Max",
                        avg: "$temp1Avg",
                    },

                    temperature2: {
                        min: "$temp2Min",
                        max: "$temp2Max",
                        avg: "$temp2Avg",
                    },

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



module.exports = { createReading, getLatestReading, getReadings, getVoltageCurrent, getStatistics }