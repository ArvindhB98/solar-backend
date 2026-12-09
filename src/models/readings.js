const mongoose = require('mongoose')

const schema = new mongoose.Schema({
    devicId : { type : String, default : "umbrella"},
    voltage : {type: Number, required : true},
    current : {type : Number, required : true},
    power : {type: Number, required : true},
    temp1 : Number,
    temp2 : Number,
    temp3 : Number,
    createdAt : {type : Date, default : Date.now, index: true},
},
{versionKey : false}
);

module.exports = mongoose.model('readings', schema)