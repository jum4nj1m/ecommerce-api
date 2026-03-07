const jwt = require("jsonwebtoken");
require("dotenv").config();


// created a middleware function that will handle the error response
module.exports.errorHandler = (err, req, res, next) => {

	// for the developers, log the error in the console/terminal
	console.error(err);

	// created a variable that will store the status code of the error
	// if there is no status code in the err parameter, we will use 500
	// 500 status code means Internal Server Error.
	const statusCode = err.status || 500;
	// to ensure thet there will always be a message sent to the user
	const errorMessage = err.message || 'Internal Server Error';

	// created a standardized error response
	// .json() method is a type of sending responses that if for a JSON object only
	res.status(statusCode).json({
		error: {
			message: errorMessage,
			errorCode: err.code || 'SERVER_ERROR',
			details: err.details || null
		}
	})
}


module.exports.createAccessToken = (user) => {

	// It will store the information received from the "user" parameter in the "data" variable
	const data = {
		id: user._id,
		email: user.email,
		isAdmin: user.isAdmin
	};

	// .sign() method will be used to generate the JSON Web Token
	return jwt.sign(data, process.env.JWT_SECRET_KEY, {});
};

module.exports.verify = (req, res, next) => {

	console.log(req.headers.authorization);

	let token = req.headers.authorization;

	if(typeof token === "undefined") {
		return res.send({auth: "Failed. No Token"});
	} else {
		console.log(token);
		token = token.slice(7, token.length);
		console.log(token);

		jwt.verify(token, process.env.JWT_SECRET_KEY, function(err, decodedToken) {
			if(err) {
				return res.status(403).send({
					auth: "Failed",
					message: err.message
				})
			} else {
				console.log("result from verify method: ")
				console.log(decodedToken);
				req.user = decodedToken;
				next();
			}
		})
	}
}



module.exports.verifyAdmin = (req, res, next) => {

	if(req.user.isAdmin) {
			next();
	} else {
		return res.status(403).send({
			auth: "Failed",
			message: "Action Forbidden"
		})
	}
}
