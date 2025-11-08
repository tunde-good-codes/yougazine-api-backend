const jwt = require('jsonwebtoken');
const moment = require('moment');
const config = require('./../config');
const AuthModel = require('./../models/api/v1/auth');
const { Response, HttpCodes } = require('./../helpers/response');

module.exports = (req, res, next) => {
  let response = new Response(req, res);
  let auth = new AuthModel();
  let token;
  try {
    token = req.headers.authorization.split(' ')[1];
  } catch (e) {
    console.log('here?');
    return response
      .status(HttpCodes.UNAUTHORIZED)
      .message('Auth failed.')
      .errorCustom('No token provided.', 'NO_TOKEN_PROVIDED')
      .send();
  }
  const decode = jwt.verify(token, config.jwt.key, function (err, decoded) {
    if (err) {
      if (err.message === 'jwt expired') {
        return response
          .status(HttpCodes.UNAUTHORIZED)
          .message('Token expired.')
          .errorCustom('Token expired', 'INVALID_USER')
          .send();
      }

      return response
        .status(HttpCodes.UNAUTHORIZED)
        .message('Auth failed.')
        .errorCustom('Invalid token', 'INVALID_TOKEN')
        .send();
    }
    auth.profile(decoded.id, (error, result) => {
      if (error) {
        return response
          .status(HttpCodes.UNAUTHORIZED)
          .message('Auth failed.')
          .errorCustom('Invalid user', 'INVALID_USER')
          .send();
      }
      result.data.password = undefined;
      req.user = result.data;
      req.auth_token = token;

      next();
    });
  });
};
