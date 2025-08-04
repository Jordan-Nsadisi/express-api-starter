//ce fichier est le serveur de l'application, c'est lui qui va lancer l'application et //qui va gérer les requêtes HTTP

const express = require('express'); //importation du module express
const userRoutes = require('./routes/user.routes.js'); //importation des routes des utilisateurs
const postRoutes = require('./routes/post.route.js'); //importation des routes des posts
const cookieParser = require('cookie-parser');
require('dotenv').config({ path: './config/.env' }); //importation du module dotenv pour gérer les variables d'environnement
require('./config/db'); //importation du fichier de configuration de la base de données
const { checkUser, requireAuth } = require('./middleware/auth.middleware.js') //importation du middleware d'authentification
const cors = require('cors') //importation du module cors
const app = express(); //création de l'application express


const corsOptions = {
    origin: process.env.CLIENT_URL,
    maxAge: 86400,  // 24 heures en secondes, Pourquoi c’est utile ? Dans une SPA (ex: React, Vue), si tu fais souvent des appels PUT ou DELETE, sans maxAge, le navigateur renvoie une OPTIONS avant chaque requête. Avec maxAge, le navigateur dit : "Je me souviens, le serveur a dit que c’était bon, pas besoin de redemander à chaque fois."
    credentials: true, // Permet d'envoyer des cookies avec les requêtes
    allowedHeaders: ['sessionId', 'content-Type'], //"Authorization" est important pour les tokens
    exposedHeaders: ['sessionId'],
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
    preflightContinue: false,
    // optionsSuccessStatus: 200   // pour compatibilité IE11 sur des navigateur des télévisions par exemples des requêtes préliminaires
}

app.use(cors(corsOptions))

// middleware pour lire les données JSON et formulaire
app.use(express.json()); // pour parser les données JSON
app.use(express.urlencoded({ extended: true })); // pour parser les données de formulaire
app.use(cookieParser()); // middleware pour lire les cookies

//middleware pour l'auth avec jwt
app.get(/^\/api\/user(\/.*)?$/, checkUser) // Vérifie l'authentification de l'utilisateur pour toutes les requêtes entrantes
app.get('/jwtid', requireAuth, (req, resp) => { // Route pour obtenir l'ID de l'utilisateur authentifié
    resp.status(200).json(resp.locals.user); // Envoie l'ID de l'utilisateur dans la réponse
});

//route de l'application, c'est ici que l'on va définir les routes de l'application
app.use('/api/user', userRoutes); //route pour les utilisateurs, c'est ici que l'on va gérer les requêtes liées aux utilisateurs
app.use('/api/post', postRoutes) //route pour les posts




//server.js est le point d'entrée de l'application, c'est lui qui va lancer le serveur et gérer les requêtes HTTP
app.listen(process.env.PORT, () => { //le serveur écoute sur le port 5000 (process.env.PORT est défini dans le fichier .env)
    //le callback est exécuté lorsque le serveur est lancé
    console.log(`Server is running on port ${process.env.PORT}`); //message de confirmation que le serveur est lancé
})