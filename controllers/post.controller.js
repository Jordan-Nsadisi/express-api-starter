const postModel = require('../models/post.model') //import du model post
const userModel = require('../models/user.model'); //import du model user
const fs = require('fs'); //import du module fs pour manipuler les fichiers
const { dirname } = require('path');
const { promisify } = require('util'); //import du module util pour utiliser les promesses
const { uploadErrors } = require('../utils/errors.utils');
const pipeline = promisify(require('stream').pipeline); //utilisation de pipeline pour gérer les flux de données
const stream = require('stream');
const ObjectId = require('mongoose').Types.ObjectId //controle des Id reconnue par la bd


//methode pour crée les posts
module.exports.createPost = async (req, resp) => {

    const { id } = req.params //recupère l'id du user qui a fais le post
    const { posterId, message, video } = req.body // Extraction des données de l'utilisateur depuis le corps de la requête

    let fileName; //on itilitialise la variable

    if (req.file !== null) { // sin'est pas null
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

        fileName = posterId + Date.now() + '.jpg' //id de la personne qui a poster + la date actuel

        //creation du fichier dans le système
        await pipeline(
            stream.Readable.from(req.file.buffer),
            fs.createWriteStream(`${__dirname}/../client/public/uploads/posts/${fileName}`)
        );
    }


    const newPost = new postModel( //creation d'une nouvelle instance avant stockage
        {
            // posterId: id, //id du posteur
            message: message,
            picture: req.file !== null ? "./uploads/posts/" + fileName : "",
            video: video,
            likers: [],
            comments: []

        })

    try {
        const posts = await newPost.save() //creation de la nouvelle instance dans la base de donnée
        console.log('posts:', posts)
        resp.status(201).json({
            message: 'Post créé avec succès',
            post: posts,
            userId: id
        })

    } catch (error) {
        console.log(error)
        resp.status(500).send(error);
    }
}


//methode pour lire les posts
module.exports.readPost = async (req, resp) => {
    try {
        const posts = await postModel.find().sort({ createdAt: -1 }) //dans le document de PostModel, tu me find et me recupère tout les posts, par ordre de création décroissant
        resp.status(200).json(posts) //tu me renvoi une response avec status 200 et les datas des users en json
    } catch (error) {
        console.log(error)
        resp.status(500).send(error);
    }
}


//methode pour update les posts
module.exports.updatePost = async (req, resp) => {

    if (!ObjectId.isValid(req.params.id)) { //si l'id n'est pas valide
        console.log('ID non reconnu : ' + req.params.id); //affiche dans la console l'id non reconnu
        return resp.status(400).send('ID introuvable' + req.params.id) //renvoi une réponse avec status 400 et un message d'erreur
    }

    try {

        const updatedRecord = { //on met à jours le message du post
            message: req.body.message
        }

        await postModel.findByIdAndUpdate( //on cherche le post avec son id et on met à jours
            req.params.id, //on capte l'id depuis les params
            { $set: updatedRecord },
            { new: true }
        )
        resp.status(200).json({ //on renvoi une réponse avec status 200 et le message de succès
            message: 'Post mis à jour avec succès',
            post: updatedRecord
        })
    } catch (error) {
        console.log(error)
        resp.status(500).send(error)
    }
}



//methode pour supprimer les posts
module.exports.deletePost = async (req, resp) => {
    const id = req.params.id
    if (!ObjectId.isValid(id)) { //si l'id n'est pas valide
        console.log('ID non reconnu : ' + id); //affiche dans la console l'id non reconnu
        return resp.status(400).send('ID introuvable' + id) //renvoi une réponse avec status 400 et un message d'erreur
    }

    try {
        const postDelete = await postModel.findByIdAndDelete(id).exec(); //cherche l'utilisateur par son id et le supprime

        if (!postDelete) {
            return resp.status(404).send("Ce post n'existe pas !");
        }
        console.log('Post supprimé :', postDelete); //affiche dans la console le post supprimé
        resp.status(200).json({
            message: 'Post supprimé',
            post: postDelete
        }) //renvoi une réponse avec status 200 et un message de confirmation de suppression
    } catch (error) {
        console.error('Erreur serveur dans la supression du post:', error);
        resp.status(500).json({ message: error.message || 'Erreur serveur inconnue' });
    }
}






//methode pour liker un post
module.exports.likePost = async (req, resp) => {
    const postId = req.params.id //on capte l'id du post
    const userId = req.body.id //on capte l'id du user qui a poster
    if (!ObjectId.isValid(postId) || !ObjectId.isValid(userId)) { //si l'id du post ou du  user n'est pas valide
        console.log('ID non reconnu : ' + postId || userId); //affiche dans la console l'id non reconnu
        return resp.status(400).json({
            status: 400,
            error: 'ID invalide',
            details: {
                postId,
                userId
            }
        }) //renvoi une réponse avec status 400 et un message d'erreur
    }

    try {

        //on ajoute l'id du user dans le tableau likers du post
        const likedPost = await postModel.findByIdAndUpdate(
            postId,
            { $addToSet: { likers: userId } },
            { new: true }
        )

        //on ajoute l'id du post dans le tableau likes du user
        await userModel.findByIdAndUpdate(
            userId,
            { $addToSet: { likes: postId } },
            { new: true }
        )

        return resp.status(200).json({
            message: 'Post liké avec succès',
            post: likedPost
        });
    } catch (error) {
        console.error('Erreur serveur dans followUser:', error);
        resp.status(500).json({ message: error.message || 'Erreur serveur inconnue' })
    }
}


//methode pour unliker un post
module.exports.unLikePost = async (req, resp) => {
    const postId = req.params.id //on capte l'id du post
    const userId = req.body.id //on capte l'id du user qui a poster
    if (!ObjectId.isValid(postId) || !ObjectId.isValid(userId)) { //si l'id du post ou du  user n'est pas valide
        console.log('ID non reconnu : ' + postId || userId); //affiche dans la console l'id non reconnu
        return resp.status(400).json({
            status: 400,
            error: 'ID invalide',
            details: {
                postId,
                userId
            }
        }) //renvoi une réponse avec status 400 et un message d'erreur
    }

    try {

        //on retire l'id du user dans le tableau likers du post
        const likedPost = await postModel.findByIdAndUpdate(
            postId,
            { $pull: { likers: userId } },
            { new: true }
        )

        //on retire l'id du post dans le tableau likes du user
        await userModel.findByIdAndUpdate(
            userId,
            { $pull: { likes: postId } },
            { new: true }
        )

        return resp.status(200).json({
            message: 'Post unliké avec succès',
            post: likedPost
        });
    } catch (error) {
        console.error('Erreur serveur dans followUser:', error);
        resp.status(500).json({ message: error.message || 'Erreur serveur inconnue' })
    }
}



//methode pour commenter un post
module.exports.commentPost = async (req, resp) => {
    const postId = req.params.id //on capte l'id du post
    const userId = req.body.commenterId //on capte l'id du user qui a commenter
    if (!ObjectId.isValid(postId) || !ObjectId.isValid(userId)) { //si l'id du post ou du  user n'est pas valide
        console.log('ID non reconnu : ' + postId || userId); //affiche dans la console l'id non reconnu
        return resp.status(400).json({
            status: 400,
            error: 'ID invalide',
            details: {
                postId,
                userId
            }
        }) //renvoi une réponse avec status 400 et un message d'erreur
    }

    try {
        const postComment = await postModel.findByIdAndUpdate(
            postId,
            {
                $push: { //on ajoute un commentaire dans le tableau comments du post
                    comments: {
                        commenterId: req.body.commenterId, //id de la personne qui commente
                        commenterPseudo: req.body.commenterPseudo, //pseudo de la personne qui commente
                        commenterText: req.body.commenterText, //contenue du commentaire
                        // timestamps: new Date().getTime() //on peut pas généré un timestamps directement dans un sous documents, raison pour lequel on le force avec la fonction Date de js
                    }
                }
            },
            { new: true }
        )

        return resp.status(200).json({
            message: 'Commentaire ajouté avec succès',
            post: postComment
        });

    } catch (error) {
        console.error('Erreur serveur dans followUser:', error);
        resp.status(500).json({ message: error.message || 'Erreur serveur inconnue' })
    }
}


// Méthode pour éditer un commentaire
module.exports.editCommentPost = async (req, resp) => {
    const { id: postId } = req.params; // ID du post
    const {
        commentId, // ID du commentaire à modifier
        commenterText, // Nouveau texte du commentaire
        userId // <-- On récupère aussi l'utilisateur connecté (propriétaire du commentaire)
    } = req.body; // Extraction des données du corps de la requête

    // Vérification des IDs
    if (!ObjectId.isValid(postId) || !ObjectId.isValid(commentId) || !ObjectId.isValid(userId)) { // Si l'un des IDs n'est pas valide
        return resp.status(400).json({
            status: 400,
            error: 'ID invalide',
            details: { postId, commentId, userId }
        });
    }

    try {
        // Récupérer le post
        const post = await postModel.findById(postId);
        if (!post) return resp.status(404).send('Post introuvable');

        // Trouver le commentaire à modifier
        const comment = post.comments.id(commentId); // Utilisation de la méthode id pour trouver le commentaire
        if (!comment) return resp.status(404).send('Commentaire introuvable');

        // Vérification que l'auteur du commentaire correspond à l'utilisateur
        if (comment.commenterId.toString() !== userId.toString()) { // Si l'ID de l'utilisateur qui modifie le commentaire n'est pas le même que celui du commentaire, on les convertit en string pour comparer parce qu'ils sont de type ObjectId
            return resp.status(403).json({ message: "Accès refusé : vous n'êtes pas l'auteur de ce commentaire." });
        }

        // Modifier le texte du commentaire
        comment.commenterText = commenterText; // Mise à jour du texte du commentaire

        // Sauvegarder le post
        await post.save();
        return resp.status(200).json({ message: 'Commentaire modifié', post });

    } catch (error) {
        console.error('Erreur serveur dans editCommentPost:', error);
        resp.status(500).json({ message: error.message || 'Erreur serveur inconnue' });
    }
}


//methode de suppression d'un commentaire sur un post
module.exports.deleteCommentPost = async (req, resp) => {
    const { id: postId } = req.params;
    const { commentId, userId } = req.body;

    if (!ObjectId.isValid(postId) || !ObjectId.isValid(commentId) || !ObjectId.isValid(userId)) {
        return resp.status(400).json({
            status: 400,
            error: 'ID invalide',
            details: { postId, commentId, userId }
        });
    }

    try {
        const post = await postModel.findById(postId);
        if (!post) return resp.status(404).send('Post introuvable');

        const comment = post.comments.id(commentId);
        if (!comment) return resp.status(404).send('Commentaire introuvable');

        // Vérifie que c'est bien l'auteur du commentaire
        if (comment.commenterId.toString() !== userId) {
            return resp.status(403).json({ error: "Vous n'avez pas le droit de supprimer ce commentaire" });
        }

        // Supprimer le commentaire du tableau
        post.comments = post.comments.filter(c => c._id.toString() !== commentId); // on filtre les commentaires pour exclure celui à supprimer

        // Sauvegarder le post après suppression
        await post.save();

        return resp.status(200).json({ message: 'Commentaire supprimé avec succès', post });

    } catch (error) {
        console.error('Erreur dans deleteCommentPost:', error);
        resp.status(500).json({ message: error.message || 'Erreur serveur inconnue' });
    }
};