const User = require('../models/User');
const bcrypt = require('bcryptjs');
const auth = require('../auth');

const { errorHandler } = require("../auth");

module.exports.registerUser = (req, res) => {

	if (!req.body.email.includes("@")){
		return res.status(400).send({
			error: "Email Invalid"
		});
	} else if (req.body.mobileNo.length !== 11){
		return res.status(400).send({
			error: "Mobile number invalid"
		});
	} else if (req.body.password.length < 8) {
		return res.status(400).send({
			error: "Pasword must be atleast 8 characters"
		});
	} else {
		let newUser = new User({
			firstName : req.body.firstName,
			lastName : req.body.lastName,
			email : req.body.email,
			mobileNo : req.body.mobileNo,
			password : bcrypt.hashSync(req.body.password, 10)
		})

		return newUser.save()
		.then(result => res.status(201).send({
			message: "Registered Successfully"
		}))
		.catch(err => errorHandler(err, req, res));
	}
};

module.exports.loginUser = (req, res) => {

	if(req.body.email.includes("@")) {
		return User.findOne({email: req.body.email})
		.then(result => {
			if(result == null) {
				return res.status(404).send({
					error: "No Email Found"
				});
			} else {
				const isPasswordCorrect = bcrypt.compareSync(req.body.password, result.password);
				if(isPasswordCorrect) {
					// this command will generate your token
					return res.status(200).send({access : auth.
						createAccessToken(result)});
				} else {
					return res.status(401).send({
						error: "Email and password do not match"
					});
				}
			}
		})
		.catch(err => errorHandler(err, req, res));
	} else {
		return res.status(400).send({
			error: "Invalid Email"
		});
	}
}

module.exports.getUserProfile = (req, res) => {
	return User.findById(req.user.id)
	.then(user => {
		if(user == null) {
			return res.status(404).send({
				error: "User not found"
			})
		} else {
			user.password = "";
			res.status(200).send({
				user: user
			})
		}
	})
	.catch(err => errorHandler(err, req, res));
};


module.exports.adminUser = (req, res) =>  {
	const userId = req.params.id;
	
	User.findByIdAndUpdate(userId, { isAdmin: true }, { new: true })
	.then(user => {
		if (!user) {
			return res.status(404).send({
				message: "User not found"
			});
		}
		res.status(200).send({
			updatedUser: user
		});
	})
	.catch (err => errorHandler(err, req, res));
};


module.exports.updateUserPassword = (req, res) => {
    if (!req.body.newPassword || req.body.newPassword.length < 8) {
        return res.status(400).send({ 
            message: "Password must be at least 8 characters long." 
        });
    }
    const hashedPassword = bcrypt.hashSync(req.body.newPassword, 10);

    User.findByIdAndUpdate(req.user.id, { password: hashedPassword }, { new: true })
        .then(user => {
            if (!user) {
                return res.status(404).send({
                    message: "User not found" 
                });
            }

            res.status(200).send({
                message: "Password updated successfully"
            });
        })
        .catch(err => errorHandler(err, req, res));
};

