const mongoose = require('mongoose'); // Importation du module mongoose pour gérer la base de données MongoDB
const { trim } = require('validator');

const PostSchema = new mongoose.Schema(
    {
        posterId: {
            type: String,
            require: true
        },
        message: {
            type: String,
            trim: true,
            maxlength: 245,
        },
        picture: {
            type: String,
            trim: true,
        },
        video: {
            type: String,
            trim: true,
        },
        likers: {
            type: [String]
        },
        comments: {
            type: [
                {
                    commenterId: String,
                    commenterPseudo: String,
                    commenterText: String,
                    createdAt: {
                        type: Date,
                        default: Date.now
                    }
                }
            ],
            require: true
        }
    },
    {
        timestamps: true
    }
)

module.exports = mongoose.model('Post', PostSchema)