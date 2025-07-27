//ce fichier gère la logique de l'authentification des utilisateurs
const userModel = require('../models/user.model'); // Importation du modèle utilisateur pour interagir avec la base de données
const jwt = require('jsonwebtoken') //importation de la lib jwt pour l'authentification

const createToken = (id) => { // Fonction pour créer un token JWT
    // Cette fonction prend un identifiant d'utilisateur et génère un token JWT
    return jwt.sign( // Création du token avec l'ID de l'utilisateur. Le token contient l'ID de l'utilisateur et est signé avec une clé secrète
        { id }, // Payload du token contenant l'ID de l'utilisateur
        process.env.TOKEN_SECRET, // Clé secrète pour signer le token, stockée dans les variables d'environnement
        { expiresIn: '24h' } // Le token expirera après 24 heures
    )
}

//methode d'inscription
module.exports.signUp = async (
    req, // Requête HTTP contenant les données de l'utilisateur
    resp // Réponse HTTP pour envoyer les résultats de l'inscription
) => {
    const { pseudo, email, password } = req.body; // Extraction des données de l'utilisateur depuis le corps de la requête
    console.log("User", req.body);

    try {
        const user = await userModel.create({ // Création d'un nouvel utilisateur dans la base de données
            pseudo, // Pseudo de l'utilisateur
            email, // Email de l'utilisateur
            password, // Mot de passe de l'utilisateur
        })
        resp.status(201).json({
            userId: user._id, // Envoi de l'ID de l'utilisateur créé dans la réponse
            pseudo: user.pseudo // Envoi du pseudo de l'utilisateur dans la réponse
        })

    } catch (error) {
        console.error(error);
        return resp.status(500).json({ error: 'Une erreur est survenue pendant l\'inscription' }); // Envoi d'une réponse d'erreur au client
    }
}