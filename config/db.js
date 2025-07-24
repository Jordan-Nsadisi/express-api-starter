//ce fichier est la configuration de la base de données

const mongoose = require('mongoose'); //importation du module mongoose pour gérer la base de données MongoDB


mongoose
    .connect("mongodb+srv://" + process.env.DB_USER_PASS + "@cluster0.qmxrstt.mongodb.net/mern-project") //connexion à la base de données MongoDB avec l'URL de connexion reçue de MongoDB Atlas)
    .then(() => console.log('MongoDB connected successfully')) //message de confirmation que la connexion à la base de données est réussie
    .catch((err) => console.error('MongoDB connection error:', err)) //message d'erreur si la connexion à la base de données échoue