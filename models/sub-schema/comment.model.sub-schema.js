//sous chemas pour les commentaires dans le post
const mongoose = require('mongoose'); // Importation du module mongoose pour gérer la base de données MongoDB

const commentSchema = new mongoose.Schema(
    {
        commenterId: {
            type: String,
            required: true
        },
        commenterPseudo: {
            type: String,
            required: true
        },
        commenterText: {
            type: String,
            required: true
        }
    },
    { timestamps: true } // Ajoute les champs createdAt et updatedAt automatiquement
);

module.exports = commentSchema;
