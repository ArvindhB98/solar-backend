const requireDeviceToken  = (req,res,next) => {
    const header = req.get('Authorization') || ""
    const [scheme, token] = header.split(" ");

    if(scheme != 'Bearer' || token != process.env.DEVICE_API_KEY) {
        return res.status(401).json({error : 'Unauthorized'});
    }
    
    next()
}

module.exports = requireDeviceToken