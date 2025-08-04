const userModel = require('../models/user.model') //import du model user
const fs = require('fs'); //import du module fs pour manipuler les fichiers
const { dirname } = require('path');
const { promisify } = require('util'); //import du module util pour utiliser les promesses
const { uploadErrors } = require('../utils/errors.utils');
const pipeline = promisify(require('stream').pipeline); //utilisation de pipeline pour gérer les flux de données
const stream = require('stream');



module.exports.uploadProfil = async (req, resp) => { //fonction pour uploader la photo de profil
    try {
        if (req.file.mimetype !== "image/jpg" && req.file.mimetype !== "image/png" && req.file.mimetype !== "image/jpeg") { // Vérification du type de fichier
            throw new Error('Invalid file type'); // Si le type de fichier n'est pas valide, on lance une erreur
        }

        if (req.file.size > 5242880) { // Vérification de la taille du fichier
            throw new Error('File size too large'); // Si la taille du fichier est trop grande, on lance une erreur
        }

        console.log("Fichier reçu :", req.file);

    } catch (err) {
        const errors = uploadErrors //fonction de gestion des erreurs
        console.log(errors(err)); // Affichage des erreurs dans la console
        return resp.status(400).send(errors(err)); // Envoie une réponse avec le statut 400 et les erreurs
    }

    const fileName = req.body.name + '.jpg'; // Récupération du nom du fichier depuis le corps de la requête, date actuelle et extension jpg, cela permet de créer un nom de fichier unique et pendant la mis a jour de la photo de profil, on ne peut pas avoir deux fois le même nom de fichier. du coup on ajoute la date actuelle pour éviter les doublons
    // const filename = req.params.id + '.jpg'; // Récupération de l'ID de l'utilisateur depuis les paramètres de la requête, cela permet de créer un nom de fichier unique pour chaque utilisateur. pour un frontend, on peut utiliser le nom de l'utilisateur ou un identifiant unique
    // const fileName = req.user.id + ".jpg"; // si tu as `req.user` injecté par un middleware d'auth


    //verification du fichier si existant
    if (!req.file) {
        return resp.status(400).json({ message: "Aucun fichier reçu." });
    }

    //creation du fichier dans le système
    await pipeline(
        stream.Readable.from(req.file.buffer),
        fs.createWriteStream(`${__dirname}/../client/public/uploads/profil/${fileName}`)
    );



    //envoie du chemin dans la base de donnée
    try {
        await userModel.findByIdAndUpdate(
            req.body.userId,
            {
                $set: //$set pour dire, change moi l'etat de :
                    { picture: "./uploads/profil/" + fileName }
            },
            { new: true }
        )

        resp.status(200).json({ //on renvoi une réponse avec status 200 et le message de succès
            message: 'Mis à jours effectuer avec succes !',
        })

    } catch (error) {
        resp.status(400).json(error);
    }

}