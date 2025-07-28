//fichier qui gère les erreurs

//erreurs lors de l'inscription
module.exports.signUpError = (err) => {

    let errors = { pseudo: '', email: '', password: '' }; // Initialisation des erreurs

    if (err.message.includes('pseudo')) { // Vérifie si l'erreur concerne le pseudo
        errors.pseudo = 'Pseudo incorrect ou déjà pris'; // Erreur pour le pseudo
    }

    // if (err.message.includes('email')) { // Vérifie si l'erreur concerne l'email
    //     errors.email = 'Email incorrect ou déjà pris'; // Erreur pour l'email
    // }

    if (err.message.includes('password')) { // Vérifie si l'erreur concerne le mot de passe
        errors.password = 'Le mot de passe doit faire au moins 6 caractères'; // Erreur pour le mot de passe
    }

    
    if (err.code === 11000) { // Vérifie si l'erreur est due à une clé dupliquée (email ou pseudo déjà utilisé)
        if (err.keyValue.pseudo) {
            errors.pseudo = 'Ce pseudo est déjà pris'; // Erreur pour le pseudo
        }
        if (err.keyValue.email) {
            errors.email = 'Cet email est déjà enregistré'; // Erreur pour l'email
        }
        return errors; // Retourne les erreurs
    }

    return errors; // Retourne les erreurs, actuellement vide
}