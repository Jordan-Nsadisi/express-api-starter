const userModel = require('../models/user.model')
const jwt = require('jsonwebtoken')

module.exports.checkUser = (req, resp, next) => {
    const token = req.coockies.jwt
    
}