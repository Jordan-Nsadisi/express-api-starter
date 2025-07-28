const userModel = require('../models/user.model')
const jwt = require('jsonwebtoken')

module.exports.checkUser = (req, resp, next) => { // Middleware pour vérifier l'authentification de l'utilisateur
    const token = req.cookies.jwt; // Récupération du token JWT depuis les cookies

    try {
        if (token) { // Si un token est présent

            jwt.verify(token, process.env.TOKEN_SECRET, async (err, decodedToken) => { // Vérification du token

                if (err) { // Si une erreur survient lors de la vérification
                    console.log(err);
                    resp.locals.user = null; // Pas d'utilisateur authentifié. les .locals sont des variables locales de la réponse, c'est à dire qu'elles sont accessibles dans les autres middlewares et dans les routes
                    resp.cookies('jwt', '', { maxAge: 1 }); // Supprime le cookie jwt
                    next() //continue au middleware suivant

                } else { // Si le token est valide
                    let user = await userModel.findById(decodedToken.id); // Recherche de l'utilisateur dans la base de données
                    resp.locals.user = user; // Stocke l'utilisateur dans les variables locales de la réponse
                    console.log(resp.locals.user); // Affiche l'utilisateur dans la console
                    next(); // Passe au middleware suivant
                }
            });
        } else { // Si aucun token n'est présent
            resp.locals.user = null; // Pas d'utilisateur authentifié
            next(); // Passe au middleware suivant
        }
    } catch (error) {
        console.log(error)
        resp.status(400).json('Erreur de vérification du token'); // Envoie une réponse d'erreur si une exception est levée
    }
}



module.exports.requireAuth = (req, resp, next) => { // Middleware pour exiger l'authentification
    const token = req.cookies.jwt; // Récupération du token JWT depuis les cookies

    if (token) { // Si un token est présent

        jwt.verify(token, process.env.TOKEN_SECRET, async (err, decodedToken) => { // Vérification du token

            if (err) { // Si une erreur survient lors de la vérification
                console.log(err);
                resp.status(401).json({ error: 'Non autorisé' }); // Envoie une réponse d'erreur 401
            } else { // Si le token est valide
                resp.locals.user = decodedToken
                console.log(decodedToken.id) // Affiche l'ID de l'utilisateur dans la console
                next(); // Passe au middleware suivant
            }
        });
    } else { // Si aucun token n'est présent
        console.log('Aucun token trouvé');
        resp.status(401).json({ error: 'Aucun token trouver' }); // Envoie une réponse d'erreur 401
    }
}