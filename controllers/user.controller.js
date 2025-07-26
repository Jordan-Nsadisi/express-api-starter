// ce fichier est le controller CRUD des utilisateurs, sans C(create)

const userModel = require('../models/user.model'); // Importation du modèle utilisateur pour interagir avec la base de données
const ObjectId = require('mongoose').Types.ObjectId // controle des Id reconnue par la bd

//methode qui renvois les users
module.exports.getAllUsers = async (req, resp) => {
    const users = await userModel.find().select('-password') //dans le document de userModel, tu me find et me recupère tout les users, excepté leurs mot de passes
    resp.status(200).json(users) //tu me renvoi une response avec status 200 et les datas des users en json
}