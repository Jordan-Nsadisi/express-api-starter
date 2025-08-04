const userModel = require('../models/user.model') //import du model user
const fs = require('fs'); //import du module fs pour manipuler les fichiers
const { dirname } = require('path');
const { promisify } = require('util'); //import du module util pour utiliser les promesses
const { uploadErrors } = require('../utils/errors.utils');
const pipeline = promisify(require('stream').pipeline); //utilisation de pipeline pour gérer les flux de données


module.exports.uploadProfil = async (req, resp) => { //fonction pour uploader la photo de profil
    try {
        if (req.file.detectedMimeType !== "image/jpg" && req.file.detectedMimeType !== "image/png" && req.file.detectedMimeType !== "image/jpeg") { // Vérification du type de fichier
            throw new Error('Invalid file type'); // Si le type de fichier n'est pas valide, on lance une erreur
        }

        if (req.file.size > 500000) { // Vérification de la taille du fichier
            throw new Error('File size too large'); // Si la taille du fichier est trop grande, on lance une erreur
        }

    } catch (err) {
        const errors = uploadErrors //fonction de gestion des erreurs
        resp.status(400).json({ errors });
    }

    const fileName = req.body.name + Date.now() + '.jpg'; // Récupération du nom du fichier depuis le corps de la requête, date actuelle et extension jpg, cela permet de créer un nom de fichier unique et pendant la mis a jour de la photo de profil, on ne peut pas avoir deux fois le même nom de fichier. du coup on ajoute la date actuelle pour éviter les doublons

    //creation du fichier dans le système
    await pipeline( // Utilisation de pipeline pour gérer le flux de données
        req.file.stream, // Flux de données du fichier uploadé
        fs.createWriteStream(`${__dirname}/../client/public/uploads/profil/${fileName}`) // Création du flux de données pour écrire le fichier dans le dossier specifier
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