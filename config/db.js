//ce fichier est la configuration de la base de données

const mongoose = require('mongoose'); //importation du module mongoose pour gérer la base de données MongoDB


mongoose
    .connect("mongodb+srv://astro17nsadisi:projet1mern@cluster0.qmxrstt.mongodb.net/mern-project", //connexion à la base de données MongoDB avec l'URL de connexion reçue de MongoDB Atlas
        {
            useNewUrlParser: true, //option pour utiliser le nouveau parser de MongoDB, c'est à dire pour éviter les avertissements de dépréciation et c'est la méthode recommandée pour se connecter à MongoDB
            useUnifiedTopology: true, //option pour utiliser la nouvelle topologie unifiée de MongoDB
            useCreateIndex: true, //option pour créer les index de manière unifiée
            useFindAndModify: false //option pour éviter les avertissements de dépréciation concernant findOneAndUpdate
        }
    )
    .then(() => console.log('MongoDB connected successfully')) //message de confirmation que la connexion à la base de données est réussie
    .catch((err) => console.error('MongoDB connection error:', err)) //message d'erreur si la connexion à la base de données échoue