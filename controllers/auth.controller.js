//ce fichier gère la logique de l'authentification des utilisateurs
const userModel = require('../models/user.model'); // Importation du modèle utilisateur pour interagir avec la base de données
const jwt = require('jsonwebtoken'); //importation de la lib jwt pour l'authentification
const { signUpError, signInErrors } = require('../utils/errors.utils');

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

        // Vérifie si un utilisateur avec cet email existe déjà
        // const existingUser = await userModel.findOne({ email });
        // if (existingUser) {
        //     return resp.status(409).json({ error: 'Email déjà utilisé' });
        // }

        const user = await userModel.create({ // Création d'un nouvel utilisateur dans la base de données
            pseudo, // Pseudo de l'utilisateur
            email, // Email de l'utilisateur
            password, // Mot de passe de l'utilisateur
        })
        resp.status(201).json({
            userId: user._id, // Envoi de l'ID de l'utilisateur créé dans la réponse
            pseudo: user.pseudo // Envoi du pseudo de l'utilisateur dans la réponse
        })

    } catch (err) {

        const errors = signUpError(err); // Appel de la fonction pour gérer les erreurs d'inscription

        console.error(errors);
        return resp.status(500).json({ errors }); // Envoi d'une réponse d'erreur au client
    }
}


//methode pour se connecter
module.exports.signIn = async (req, resp) => {
    const { email, password } = req.body //destructuring et recuperation des élements à utlisiser

    try {
        const user = await userModel.login(email, password); // Appel de la méthode de connexion du modèle utilisateur
        const token = createToken(user._id) // Création d'un token JWT avec l'ID de l'utilisateur connecté

        resp.cookie( // Envoi du token dans un cookie HTTP
            'jwt', // Le nom du cookie est 'jwt'
            token, // Le cookie contient le token JWT
            {
                httpOnly: true,
                maxAge: 3 * 24 * 60 * 60 * 1000, // Le cookie expire après 3 jours
                // secure: true, // En production, il est recommandé d'utiliser HTTPS pour sécuriser le cookie
                // sameSite: "Strict", // Le cookie est envoyé uniquement pour les requêtes du même site
            }
        )

        resp.status(200).json({ user: user._id }) // Envoi de l'ID de l'utilisateur dans la réponse
        console.log('user connecté', user._id); // Log de l'ID de l'utilisateur connecté

    } catch (error) {
        const errors = signInErrors(error) // Appel de la fonction pour gérer les erreurs de connexion

        console.log('erreur lors de la connexion', errors)
        resp.status(500).json({ errors }); // Envoi d'une réponse d'erreur au client
    }
}
// //methode pour se connecter
// module.exports.signIn = async (req, resp) => {
//     const { email, password } = req.body //destructuring et recuperation des élements à utlisiser

//     try {
//         const userLogin = await userModel.login(email, password); // Appel de la méthode de connexion du modèle utilisateur
//         if (!userLogin) {
//             return resp.status(401).json({ error: 'Identifiants invalides' }); // Envoi d'une réponse d'erreur si les identifiants sont invalides
//         }
//         const token = jwt.sign({ userId: userLogin._id }, process.env.JWT_SECRET, { expiresIn: '1h' }); // Création d'un token JWT
//         resp.status(200).json({ token }); // Envoi du token dans la réponse
//     } catch (error) {
//         console.error(error);
//         resp.status(500).json({ error: 'Une erreur est survenue pendant la connexion' }); // Envoi d'une réponse d'erreur au client
//     }
// }

//methode pour se deconnecter
module.exports.logout = (req, resp) => {
    try {
        resp.cookie( // Suppression du cookie JWT en le définissant avec une durée de vie maximale de 1 milliseconde
            'jwt',
            '', // Le cookie est vide pour le supprimer
            { maxAge: 1 }
        )

        // resp.redirect('/')
        resp.status(200).json({ message: 'Déconnexion réussie' }); // Envoi d'une réponse de succès au client
        console.log('user déconnecté'); // Log de la déconnexion de l'utilisateur
    } catch (error) {
        console.error('Erreur lors de la déconnexion', error);
        resp.status(500).json({ error: 'Une erreur est survenue pendant la déconnexion' }); // Envoi d'une réponse d'erreur au client
    }
}