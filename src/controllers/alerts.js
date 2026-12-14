const readings = require("../models/readings");
const ALERT_LIMITS = require("../config/alertLimits");

const hasValue = (v) => v !== undefined && v !== null && !Number.isNaN(Number(v));

// Compare one reading against the limits and return the active alerts
const buildAlerts = (reading) => {
  const alerts = [];
  const time = reading.createdAt;

  // VOLTAGE
  if (hasValue(reading.voltage) && reading.voltage > ALERT_LIMITS.voltageMax) {
    alerts.push({
      type: "voltage",
      title: "High Voltage",
      message: `Voltage is ${reading.voltage} V (limit ${ALERT_LIMITS.voltageMax} V)`,
      value: reading.voltage,
      limit: ALERT_LIMITS.voltageMax,
      unit: "V",
      time,
    });
  }

  // CURRENT (stored in mA, limit is in A)
  if (hasValue(reading.current)) {
    const currentA = reading.current / 1000;
    if (currentA > ALERT_LIMITS.currentMax) {
      alerts.push({
        type: "current",
        title: "High Current",
        message: `Current is ${currentA.toFixed(2)} A (limit ${ALERT_LIMITS.currentMax} A)`,
        value: Number(currentA.toFixed(3)),
        limit: ALERT_LIMITS.currentMax,
        unit: "A",
        time,
      });
    }
  }

  // TEMPERATURE
  if (hasValue(reading.temp1) && reading.temp1 > ALERT_LIMITS.temperatureMax) {
    alerts.push({
      type: "temperature",
      title: "High Temperature",
      message: `Temperature is ${reading.temp1} °C (limit ${ALERT_LIMITS.temperatureMax} °C)`,
      value: reading.temp1,
      limit: ALERT_LIMITS.temperatureMax,
      unit: "°C",
      time,
    });
  }

  return alerts;
};

// GET /api/readings/alerts
const getAlerts = async (req, res) => {
  try {
    const latest = await readings.findOne().sort({ createdAt: -1 }).lean();

    if (!latest) {
      return res.json({ count: 0, readingTime: null, data: [] });
    }

    const alerts = buildAlerts(latest);

    res.json({
      count: alerts.length,
      readingTime: latest.createdAt,
      data: alerts,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Could not retrieve alerts" });
  }
};

module.exports = { getAlerts };
