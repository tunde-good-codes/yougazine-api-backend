'use strict';
const UserCollection = require('../../../collections/user');
const AdminUserCollection = require('../../../collections/adminuser');
const RoleCollection = require('../../../collections/role');

const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt-node');
const async = require('async');
const moment = require('moment');
const config = require('./../../../config');
const common = require('./../../../helpers/common');
const mail = require('./../../../helpers/mail');
const fs = require('fs');
const mongoose = require('mongoose');

class AuthModel {
  constructor() {}

  userLogin(data, callback) {
    const tasks = [
      function getUser(cb) {
        UserCollection.findOne(
          { email: data.email.toLowerCase() },
          (err, user) => {
            if (err) return cb(err);
            if (!user)
              return cb({ field: 'email', message: 'Email is not registered' });
            if (!user.is_verified)
              return cb({ message: 'Account not activated.' });
            cb(null, { user });
          }
        );
      },

      function loginAdminUser(payload, cb) {
        bcrypt.compare(data.password, payload.user.password, (err, result) => {
          if (err) return cb(err);
          if (!result)
            return cb({ field: 'password', message: 'Invalid credentials' });

          const user = payload.user.toObject();
          delete user.__v;
          delete user.password;

          const token = jwt.sign(
            { id: user._id, token_creation_date: moment().format() },
            config.jwt.key
          );

          cb(null, { user, token });
        });
      },

      function getRole(payload, cb) {
        RoleCollection.findOne({ _id: payload.user.role }, (err, role) => {
          if (err) return cb(err);
          if (!role)
            return cb({ field: 'role', message: 'Role is not registered' });

          payload.user.role = role.name.toLowerCase();
          cb(null, {
            user: payload.user,
            token: payload.token
          });
        });
      }
    ];

    async.waterfall(tasks, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(null, {
        message: 'Login successful.',
        data: results
      });
    });
  }

  createUser(data, callback) {
    const tasks = [
      function checkEmail(cb) {
        UserCollection.findOne(
          { email: data.email.toLowerCase() },
          (err, result) => {
            if (err) {
              return callback(err);
            }

            if (result) {
              return callback({
                field: 'email',
                message: 'Email already used.'
              });
            } else {
              cb(null, {
                message: 'Email not found.'
              });
            }
          }
        );
      },

      function checkMobile(payload, cb) {
        if (data.mobile) {
          UserCollection.findOne({ mobile: data.mobile }, (err, result) => {
            if (err) {
              return callback(err);
            }

            if (result) {
              return callback({
                field: 'Mobile',
                message: 'Mobile already used.'
              });
            } else {
              cb(null, {
                message: 'Email not found.'
              });
            }
          });
        } else {
          cb(null, {
            message: 'Email not found.'
          });
        }
      },

      function user(payload, cb) {
        bcrypt.hash(data.password, null, null, function (err, hash) {
          if (err) {
            return callback(err);
          }

          let otp = Math.floor(100000 + Math.random() * 900000);
          let register = new UserCollection({
            first_name: data.first_name,
            last_name: data.last_name,
            email: data.email.toLowerCase(),
            mobile: data.mobile,
            password: hash,
            role: '6556ff5b41ea3f14900e5a3d',
            activation_code: otp,
            created_at: moment().format('YYYY-MM-DD HH:mm:ss')
          });

          register.save((err, result) => {
            if (err) {
              return callback(err);
            }
            // let token = jwt.sign({
            //     email: data.email,
            //     code: otp,
            //     token_creation_date: moment().format()
            // }, config.jwt.activation_key,{expiresIn: '10min'});

            // let activation_link = process.env.SERVER_URL+'/auth/activate-account/'+token;

            fs.readFile(
              './emailtemplate/activation.html',
              'utf8',
              (err, content) => {
                if (err) {
                  return callback(err);
                }

                let htmlcontent = content;

                htmlcontent = htmlcontent.replace('{otp}', otp);
                htmlcontent = htmlcontent.replace(
                  '{user}',
                  data.first_name + ' ' + (data.last_name ? data.last_name : '')
                );
                //htmlcontent = htmlcontent.replace('{activation_link}', activation_link);

                let message = {
                  to: data.email,
                  subject: 'Activate Your Account',
                  html: htmlcontent
                };

                mail.send(message, (err, result) => {
                  if (err) {
                    console.error('Error sending activation mail:', err);
                  }

                  console.log('Activation mail sent.');
                });
              }
            );

            result.__v = undefined;
            result.password = undefined;
            cb(null, { user: result });
            // cb(null, {user: result, token:token});
          });
        });
      }
    ];

    async.waterfall(tasks, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: 'User registered successfully',
        data: results
      });
    });
  }

  activateAccount(data, callback) {
    const tasks = [
      function checkCode(cb) {
        UserCollection.findOne(
          { activation_code: data.activation_code },
          (err, result) => {
            if (err) {
              return callback(err);
            }

            if (result) {
              if (result.is_verified) {
                return callback({
                  field: 'activation_code',
                  message: 'Account already activated.'
                });
              }
              result.__v = undefined;
              result.password = undefined;

              cb(null, {
                user: result,
                message: 'Code matched.'
              });
            } else {
              return callback({
                field: 'activation_code',
                message: 'Activation code not matched.'
              });
            }
          }
        );
      },
      function updateStatus(payload, cb) {
        let status = {
          is_verified: true,
          activation_code: null,
          updated_at: moment().format('YYYY-MM-DD HH:mm:ss')
        };

        UserCollection.updateOne(
          { activation_code: data.activation_code },
          status,
          (err, res) => {
            if (err) {
              callback(err);
            }

            let token = jwt.sign(
              {
                id: payload.user._id,
                token_creation_date: moment().format()
              },
              config.jwt.key
            );

            fs.readFile(
              './emailtemplate/welcome.html',
              'utf8',
              (err, content) => {
                if (err) {
                  return callback(err);
                }

                let htmlcontent = content;

                htmlcontent = htmlcontent.replace(
                  '{user}',
                  payload.user.first_name +
                    ' ' +
                    (payload.user.last_name ? payload.user.last_name : '')
                );

                let message = {
                  to: payload.user.email,
                  subject: 'Welcome to Yougazine',
                  html: htmlcontent
                };

                mail.send(message, (err, result) => {
                  if (err) {
                    return callback(err);
                  }

                  console.log('Welcome mail sent.');
                });
              }
            );
            cb(null, { user: payload.user, token: token });
            //cb(null, {message: "Welcome mail sent"});
          }
        );
      }
    ];

    async.waterfall(tasks, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: 'Account activated successfully.',
        data: results
      });
    });
  }

  resend(data, callback) {
    const tasks = [
      function checkCode(cb) {
        UserCollection.findOne(
          { email: data.email.toLowerCase() },
          (err, result) => {
            if (err) {
              return callback(err);
            }

            if (result) {
              if (result.is_verified) {
                return callback({
                  field: 'activation_code',
                  message: 'Account already activated.'
                });
              } else {
                return cb(null, {
                  user: result
                });
              }
            } else {
              return callback({
                field: 'email',
                message: 'User not found.'
              });
            }
          }
        );
      },
      function updateStatus(payload, cb) {
        let otp = Math.floor(100000 + Math.random() * 900000);
        let status = {
          activation_code: otp,
          updated_at: moment().format('YYYY-MM-DD HH:mm:ss')
        };

        UserCollection.updateOne(
          { email: data.email.toLowerCase() },
          status,
          (err, res) => {
            if (err) {
              callback(err);
            }
            return cb(null, {
              user: payload.user
            });
          }
        );
      },
      function checkCode(payload, cb) {
        UserCollection.findOne(
          { email: data.email.toLowerCase() },
          (err, result) => {
            if (err) {
              return callback(err);
            }

            if (result) {
              if (result.is_verified) {
                return callback({
                  field: 'activation_code',
                  message: 'Account already activated.'
                });
              } else {
                fs.readFile(
                  './emailtemplate/activation.html',
                  'utf8',
                  (err, content) => {
                    if (err) {
                      return callback(err);
                    }
                    let htmlcontent = content;
                    htmlcontent = htmlcontent.replace(
                      '{otp}',
                      result.activation_code
                    );
                    htmlcontent = htmlcontent.replace(
                      '{user}',
                      payload.user.first_name +
                        ' ' +
                        (payload.user.last_name ? payload.user.last_name : '')
                    );
                    let message = {
                      to: data.email,
                      subject: 'Activate Your Account',
                      html: htmlcontent
                    };
                    // Pass control to the next function in the waterfall
                    cb(null, {
                      user: payload.user,
                      message: message
                    });
                  }
                );
              }
            } else {
              return callback({
                field: 'email',
                message: 'User not found.'
              });
            }
          }
        );
      },
      function sendActivationEmail(payload, cb) {
        mail.send(payload.message, (err, result) => {
          if (err) {
            return cb(err);
          }

          console.log('Activation mail sent here.');
          cb(null, { message: 'Activation mail sent' });
        });
      }
    ];

    async.waterfall(tasks, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: 'Activation mail sent successfully.'
      });
    });
  }

  profile(id, callback) {
    UserCollection.findOne({ _id: id }, (err, result) => {
      if (err) {
        callback(err);
      }

      if (result) {
        result.__v = undefined;
        callback(null, {
          message: 'User profile fetched successfully',
          data: result
        });
      } else {
        callback({
          message: 'User profile fetched successfully'
        });
      }
    });
  }

  admin(id, callback) {
    AdminUserCollection.findOne({ _id: id }, (err, result) => {
      if (err) {
        callback(err);
      }

      if (result) {
        result.__v = undefined;
        callback(null, {
          message: 'User profile fetched successfully',
          data: result
        });
      } else {
        callback({
          message: 'User profile fetched successfully'
        });
      }
    });
  }

  changePassword(user, data, callback) {
    const tasks = [
      function changePassword(cb) {
        UserCollection.findOne(
          { email: user.email.toLowerCase() },
          (err, result) => {
            if (err) {
              return callback(err);
            }

            if (result) {
              bcrypt.compare(
                data.current_password,
                result.password,
                function (err, compaire) {
                  if (err) {
                    callback(err);
                  }

                  if (compaire) {
                    bcrypt.hash(
                      data.password,
                      null,
                      null,
                      function (err, hash) {
                        if (err) {
                          callback(err);
                        }

                        let verify = {
                          password: hash,
                          updated_at: moment().format('YYYY-MM-DD HH:mm:ss')
                        };

                        UserCollection.updateOne(
                          { _id: user._id },
                          verify,
                          (err, res) => {
                            if (err) {
                              callback(err);
                            }

                            cb(null, {
                              _id: user._id
                            });
                          }
                        );
                      }
                    );
                  } else {
                    callback({
                      field: 'password',
                      message: "Current password didn't match."
                    });
                  }
                }
              );
            }
          }
        );
      }
    ];

    async.waterfall(tasks, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: 'Password changed successfully',
        data: results
      });
    });
  }

  forgotPassword(data, callback) {
    let tasks = [
      function forgotPassword(cb) {
        UserCollection.find({ email: data.email }, (err, result) => {
          if (err) {
            callback(err);
          }

          if (result && result.length > 0) {
            let password = common.getRandom(10);

            bcrypt.hash(password, null, null, function (err, hash) {
              if (err) {
                callback(err);
              }

              let forgot = {
                password: hash,
                updated_at: moment().format('YYYY-MM-DD HH:mm:ss')
              };

              UserCollection.updateOne(
                { email: data.email },
                forgot,
                (err, res) => {
                  if (err) {
                    callback(err);
                  }

                  fs.readFile(
                    './emailtemplate/forgot_password.html',
                    'utf8',
                    (err, content) => {
                      if (err) {
                        return callback(err);
                      }

                      let htmlcontent = content;

                      htmlcontent = htmlcontent.replace('{password}', password);
                      htmlcontent = htmlcontent.replace(
                        '{user}',
                        result[0].first_name
                      );

                      let message = {
                        to: data.email,
                        subject: 'Forgot password',
                        html: htmlcontent
                      };

                      mail.send(message, (err, result) => {
                        if (err) {
                          return callback(err);
                        }

                        cb(null, { email: data.email });
                      });
                    }
                  );
                }
              );
            });
          } else {
            callback({ message: 'User not found.' });
          }
        });
      }
    ];

    async.waterfall(tasks, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: 'Email sent with new password.',
        data: results
      });
    });
  }

  contactUs(data, callback) {
    fs.readFile('./emailtemplate/contactus.html', 'utf8', (err, content) => {
      if (err) {
        return callback(err);
      }

      let htmlcontent = content;

      htmlcontent = htmlcontent.replace('{name}', data.name);
      htmlcontent = htmlcontent.replace('{email}', data.email);
      htmlcontent = htmlcontent.replace('{phone}', data.phone);
      htmlcontent = htmlcontent.replace('{message}', data.message);

      let message = {
        to: process.env.CONTACTUS_EMAIL,
        subject: 'Contact form Enquiry',
        html: htmlcontent
      };

      mail.send(message, (err, result) => {
        if (err) {
          return callback(err);
        }

        console.log('Contact form mail sent.');

        return callback(false, {
          message: 'Enquiry submitted Successfully.'
        });
      });
    });
  }

  submitCareerForm(data, file, callback) {
    fs.readFile('./emailtemplate/careerform.html', 'utf8', (err, content) => {
      if (err) {
        return callback(err);
      }

      let htmlcontent = content;

      htmlcontent = htmlcontent.replace('{name}', data.name);
      htmlcontent = htmlcontent.replace('{email}', data.email);
      htmlcontent = htmlcontent.replace('{message}', data.message);

      let message = {
        to: process.env.CONTACTUS_EMAIL,
        subject: 'Career form Submission',
        html: htmlcontent,
        attachments: [
          {
            filename: file[0].originalname,
            content: file[0].buffer
          }
        ]
      };

      mail.send(message, (err, result) => {
        if (err) {
          return callback(err);
        }

        console.log('Career form mail sent.');

        return callback(false, {
          message: 'Career Form submitted Successfully.'
        });
      });
    });
  }

  subscribeNewsletter(data, callback) {
    if (data.email) {
      callback(null, {
        message: 'Subscribed Successfully.'
      });
    } else {
      callback({
        message: 'Email is required'
      });
    }
  }

  adminLogin(data, callback) {
    const tasks = [
      function getUser(cb) {
        UserCollection.findOne(
          { email: data.email.toLowerCase() },
          (err, user) => {
            if (err) {
              callback(err);
            }

            if (user) {
              if (!user.is_verified) {
                return callback({
                  message: 'Account not activated.'
                });
              }
              cb(null, { user: user });
            } else {
              return callback(
                { field: 'email', message: 'Email is not registered' },
                null
              );
            }
          }
        );
      },

      function loginAdminUser(payload, cb) {
        UserCollection.findOne(
          { email: data.email.toLowerCase() },
          (err, user) => {
            if (err) {
              callback(err);
            }

            if (user) {
              bcrypt.compare(
                data.password,
                user.password,
                function (err, result) {
                  if (err) {
                    callback(err);
                  }

                  if (result) {
                    user.__v = undefined;
                    user.password = undefined;

                    let token = jwt.sign(
                      {
                        id: user._id,
                        token_creation_date: moment().format()
                      },
                      config.jwt.key
                    );

                    cb(null, {
                      user: user,
                      role: user.role,
                      token: token
                    });
                  } else {
                    callback(
                      { field: 'password', message: 'Invalid credentials' },
                      null
                    );
                  }
                }
              );
            } else {
              return callback(
                { field: 'email', message: 'Email is not registered' },
                null
              );
            }
          }
        );
      },

      function getRole(payload, cb) {
        RoleCollection.findOne({ _id: payload.user.role }, (err, role) => {
          if (err) {
            callback(err);
          }
          payload.user.role = role.name.toLowerCase();
          if (role.name.toLowerCase() == 'admin') {
            cb(null, {
              user: payload.user,
              token: payload.token
            });
          } else {
            return callback({ message: 'User is not an Admin' }, null);
          }
        });
      }
    ];

    async.waterfall(tasks, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: 'Admin Login successful.',
        data: results
      });
    });
  }
}

module.exports = AuthModel;
