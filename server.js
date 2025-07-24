//ce fichier est le serveur de l'application, c'est lui qui va lancer l'application et //qui va gérer les requêtes HTTP

const express = require('express'); //importation du module express
const app = express(); //création de l'application express



app.listen(5000, () => { //le serveur écoute sur le port 5000
    //le callback est exécuté lorsque le serveur est lancé
    console.log('Server is running on port 5000'); //message de confirmation que le serveur est lancé
})