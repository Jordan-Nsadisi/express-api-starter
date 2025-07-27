// ce fichier est le controller CRUD des utilisateurs, sans C(create)

const userModel = require('../models/user.model'); // Importation du modèle utilisateur pour interagir avec la base de données
const { param } = require('../routes/user.routes');
const ObjectId = require('mongoose').Types.ObjectId // controle des Id reconnue par la bd

//methode qui renvois les users
module.exports.getAllUsers = async (req, resp) => {
    const users = await userModel.find().select('-password') //dans le document de userModel, tu me find et me recupère tout les users, excepté leurs mot de passes
    resp.status(200).json(users) //tu me renvoi une response avec status 200 et les datas des users en json
}

//methode qui renvois un user par rapport à son id
module.exports.userInfos = async (req, resp) => {
    console.log(req.params);

    if (!ObjectId.isValid(req.params.id)) { //si l'id n'est pas valide
        console.log('ID non reconnu : ' + req.params.id); //affiche dans la console l'id non reconnu
        return resp.status(400).send('ID introuvable' + req.params.id) //renvoi une réponse avec status 400 et un message d'erreur
    }

    try {
        const userFind = await userModel.findById(req.params.id).select('-password')
        console.log('userFind:', userFind);


        if (!userFind) {
            return resp.status(404).send('Utilisateur non trouvé');
        }

        resp.status(200).send(userFind)//renvoi une réponse avec status 200 et les données de l'utilisateur trouvé, sans mot de passe
    } catch (error) {
        console.log('Erreur lors de la recherche de l’utilisateur :', error);
        resp.status(500).send('Erreur serveur');
    }

}


//methode qui met à jour un user
module.exports.updateUser = async (req, resp) => {
    if (!ObjectId.isValid(req.params.id)) { //si l'id passé en paramètre n'est pas valide
        console.log('ID non reconnu : ' + req.params.id); //affiche dans la console l'id non reconnu
        return resp.status(400).send('ID introuvable' + req.params.id) //renvoi une réponse avec status 400 et un message d'erreur
    }

    try {
        // const userUpdate = await userModel.findOneAndUpdate({
        //     _id: req.params.id //filtre, cherche un utilisateur par son id
        // }, req.body, { new: true }) //met à jour l'utilisateur avec les nouvelles données

        const updatedUser = await userModel.findByIdAndUpdate(
            req.params.id, // cherche l'utilisateur par son id
            { $set: { bio: req.body.bio } }, // met à jour le champ bio avec la nouvelle valeur
            {
                new: true, // pour renvoyer le document mis à jour
                runValidators: true // pour valider les données avant la mise à jour
                // upsert: true //  si aucun user trouvé, on en crée un nouveau ( dangereux ici !)
            }
        )

        if (!updatedUser) {
            return resp.status(404).send('Utilisateur non trouvé');
        }

        resp.status(200).send(updatedUser); //renvoi une réponse avec status 200 et les données de l'utilisateur mis à jour
    } catch (error) {
        console.error('Erreur serveur dans updateUser:', error);
        resp.status(500).json({ message: error.message || 'Erreur serveur inconnue' });
    }
}


//methode qui supprime un user
module.exports.deleteUser = async (req, resp) => {
    const { id } = req.params; //destructuration de l'id passé en paramètre

    if (!ObjectId.isValid(req.params.id)) { //si l'id passé en paramètre n'est pas valide
        console.log('ID non reconnu : ' + req.params.id); //affiche dans la console l'id non reconnu
        return resp.status(400).send('ID introuvable' + req.params.id) //renvoi une réponse avec status 400 et un message d'erreur
    }

    try {
        const userDelete = await userModel.findByIdAndDelete(id).exec(); //cherche l'utilisateur par son id et le supprime

        if (!userDelete) {
            return resp.status(404).send('Utilisateur non trouvé');
        }
        console.log('Utilisateur supprimé :', userDelete); //affiche dans la console l'utilisateur supprimé
        resp.status(200).send('Utilisateur supprimé'); //renvoi une réponse avec status 200 et un message de confirmation de suppression
    } catch (error) {
        console.error('Erreur serveur dans deleteUser:', error);
        resp.status(500).json({ message: error.message || 'Erreur serveur inconnue' });
    }
}




//methode pour follow un user
module.exports.followUser = async (req, resp) => {
    const { id } = req.params; //destructuration de l'id passé en paramètre

    //verification des ids si existants
    if (!ObjectId.isValid(req.params.id) || !ObjectId.isValid(req.body.idToFollow)) {
        console.log('ID non reconnu : ' + id, req.body.idToFollow);
        return resp.status(400).send('ID introuvable' + id || req.body.idToFollow)
    }

    try {

        //add to the follower list de la personne qui suit
        await userModel.findByIdAndUpdate(
            id, //on recupère l'id de la personne qui veut suivre, recupèrer depuis le destructuring du req.params.id
            {
                $addToSet: { // $addToSet permet d'ajouter un élément à un tableau sans le dupliquer
                    following: req.body.idToFollow // on ajoute l'id de la personne à suivre dans le tableau following
                }
            },
            {
                new: true, // pour renvoyer le document mis à jour
                runValidators: true // pour valider les données avant la mise à jour
                // upsert: true //  si aucun user trouvé, on en crée un nouveau ( dangereux ici !)
            }
        )

        //add to following list de la personne qui est suivie
        await userModel.findByIdAndUpdate(
            req.body.idToFollow, //on recupère l'id de la personne à suivre, recupèrer depuis le destructuring du req.body.idToFollow
            {
                $addToSet: {
                    followers: id // on ajoute l'id de la personne qui suit dans le tableau followers
                }
            },
            {
                new: true, // pour renvoyer le document mis à jour
                runValidators: true // pour valider les données avant la mise à jour
                // upsert: true //  si aucun user trouvé, on en crée un nouveau ( dangereux ici !)
            }
        )

        return resp.status(200).json({ message: "Follow OK" })

    } catch (error) {
        console.error('Erreur serveur dans followUser:', error);
        resp.status(500).json({ message: error.message || 'Erreur serveur inconnue' });
    }
}



//methode pour unfollow un user
module.exports.unFollowUser = async (req, resp) => {
    const { id } = req.params; //destructuration de l'id passé en paramètre

    //verification des ids si existants
    if (!ObjectId.isValid(req.params.id) || !ObjectId.isValid(req.body.idToUnFollow)) {
        console.log('ID non reconnu : ' + id, req.body.idToUnFollow);
        return resp.status(400).send('ID introuvable' + id || req.body.idToUnFollow)
    }

    try {
        //delete to the follower list de la personne qui suit
        await userModel.findByIdAndUpdate(
            id, //on recupère l'id de la personne qui veut suivre, recupèrer depuis le destructuring du req.params.id
            {
                $pull: { // $pull permet de supprimer un élément d'un tableau
                    following: req.body.idToUnFollow
                }
            },
            {
                new: true, // pour renvoyer le document mis à jour
                runValidators: true // pour valider les données avant la mise à jour
                // upsert: true //  si aucun user trouvé, on en crée un nouveau ( dangereux ici !)
            }
        )

        //add to following list de la personne qui est suivie
        await userModel.findByIdAndUpdate(
            req.body.idToUnFollow,
            {
                $pull: {
                    followers: id
                }
            },
            {
                new: true, // pour renvoyer le document mis à jour
                runValidators: true // pour valider les données avant la mise à jour
            }
        )

        return resp.status(200).json({ message: "Unfollow OK" })

    } catch (error) {
        console.error('Erreur serveur dans deleteUser:', error);
        resp.status(500).json({ message: error.message || 'Erreur serveur inconnue' });
    }
}