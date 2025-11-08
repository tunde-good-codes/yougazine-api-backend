const jwt = require('jsonwebtoken');
const moment = require('moment');
const config = require('../config');
const AuthModel = require('../models/api/v1/auth');
const RoleCollection = require('../collections/role');
const { Response, HttpCodes } = require('../helpers/response');

module.exports = (req, res, next) => {
  let response = new Response(req, res);
  let auth = new AuthModel();
  let token;
  try {
    token = req.headers.authorization.split(' ')[1];
  } catch (e) {
    return response
      .status(HttpCodes.UNAUTHORIZED)
      .message('Auth failed.')
      .errorCustom('No token provided.', 'NO_TOKEN_PROVIDED')
      .send();
  }
  const decode = jwt.verify(
    token,
    config.jwt.resetPassword,
    function (err, decoded) {
      if (err) {
        return response
          .status(HttpCodes.UNAUTHORIZED)
          .message('Auth failed.')
          .errorCustom('Invalid token', 'INVALID_TOKEN')
          .send();
      }

      auth.admin(decoded.id, (error, result) => {
        if (error) {
          return response
            .status(HttpCodes.UNAUTHORIZED)
            .message('Auth failed.')
            .errorCustom('Invalid user', 'INVALID_USER')
            .send();
        }
        let token_creation_date = moment(decoded.token_creation_date).format(
          'YYYY-MM-DD HH:mm:ss'
        );
        let password_creation_date = moment(
          result.data.password_creation_date
        ).format('YYYY-MM-DD HH:mm:ss');
        if (
          result.data.password_creation_date &&
          token_creation_date < password_creation_date
        ) {
          return response
            .status(HttpCodes.UNAUTHORIZED)
            .message('Token expired.')
            .errorCustom('Token expired', 'INVALID_USER')
            .send();
        }

        RoleCollection.findOne(
          { _id: result.data.role },
          (error, roleResult) => {
            if (error) {
              return response
                .status(HttpCodes.UNAUTHORIZED)
                .message('Auth failed.')
                .errorCustom('Invalid user', 'INVALID_USER')
                .send();
            }
            if (
              roleResult.name.toLowerCase() == 'admin' ||
              roleResult.name.toLowerCase() == 'super_admin'
            ) {
              result.data.password = undefined;
              req.user = result.data;
              req.auth_token = token;
              next();
            } else {
              return response
                .status(HttpCodes.UNAUTHORIZED)
                .message('User is not Admin')
                .errorCustom('User is not Admin', 'INVALID_USER_ROLE')
                .send();
            }
          }
        );
      });
    }
  );
};
