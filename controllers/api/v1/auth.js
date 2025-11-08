"use strict";
const { Response, HttpCodes } = require("./../../../helpers/response");
const AuthModel = require("./../../../models/api/v1/auth");
const fs = require("fs");

class AuthController {
  /**
   * User API Middleares
   */
  constructor() {
    this.userlogin = this.userlogin.bind(this);
    this.createuser = this.createuser.bind(this);
    this.changePassword = this.changePassword.bind(this);
    this.forgotPassword = this.forgotPassword.bind(this);
    this.activateAccount = this.activateAccount.bind(this);
    this.submitCareerForm = this.submitCareerForm.bind(this);
    this.resend = this.resend.bind(this);
    this.contactUs = this.contactUs.bind(this);
    this.subscribeNewsletter = this.subscribeNewsletter.bind(this);
    this.adminlogin = this.adminlogin.bind(this);
    this.auth = new AuthModel();
  }

  /**
   * User Login
   * @param req
   * @param res
   */
  userlogin(req, res) {
    let response = new Response(req, res);
    this.auth.userLogin(req.body, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  /**
   * Register
   * @param req
   * @param res
   */
  createuser(req, res) {
    let response = new Response(req, res);
    this.auth.createUser(req.body, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  /**
   * User Password Change
   * @param req
   * @param res
   */
  changePassword(req, res) {
    let response = new Response(req, res);
    this.auth.changePassword(req.user, req.body, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  // activateAccount(req, res) {
  //     let response = new Response(req, res);
  //         this.auth.activateAccount(req.params.token, (error, result) => {
  //         if (error) {
  //             //res.error("Invalid Token");
  //             //res.redirect('http://yougazine.com');
  //             // response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
  //             fs.readFile("./emailtemplate/expired.html", 'utf8', (err, expiredcontent) => {
  //                 if (err) {
  //                     return callback(err);
  //                 }
  //                 let htmlverified = expiredcontent;

  //                 res.end(htmlverified);

  //             });
  //         } else {
  //             fs.readFile("./emailtemplate/thankyouverfied.html", 'utf8', (err, verifiedcontent) => {
  //                 if (err) {
  //                     return callback(err);
  //                 }
  //                 let htmlverified = verifiedcontent;
  //                 htmlverified = htmlverified.replace('{website_url}', process.env.WEBSITE_URL);

  //                 res.end(htmlverified);

  //             });
  //             //response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
  //         }
  //     });
  // }

  activateAccount(req, res) {
    let response = new Response(req, res);
    this.auth.activateAccount(req.body, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  /**
   * Forgot Password
   * @param req
   * @param res
   */
  forgotPassword(req, res) {
    let response = new Response(req, res);
    this.auth.forgotPassword(req.body, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  resend(req, res) {
    let response = new Response(req, res);
    this.auth.resend(req.body, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  contactUs(req, res) {
    let response = new Response(req, res);
    this.auth.contactUs(req.body, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  submitCareerForm(req, res) {
    let response = new Response(req, res);
    this.auth.submitCareerForm(req.body, req.files, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  subscribeNewsletter(req, res) {
    let response = new Response(req, res);
    this.auth.subscribeNewsletter(req.body, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  adminlogin(req, res) {
    let response = new Response(req, res);
    this.auth.adminLogin(req.body, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }
}

module.exports = AuthController;
