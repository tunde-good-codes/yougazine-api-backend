const nodemailer = require("nodemailer");
const config = require("./../config");
const transport = nodemailer.createTransport({
  host: config.mail.host,
  port: config.mail.port,
  secure: false,
  auth: {
    user: config.mail.username,
    pass: config.mail.password,
  },
});

const MailNotification = {
  send(data, callback) {
    data.from = config.mail.from;
    transport.sendMail(data, function (err, result) {
      if (err) {
        callback(err);
      } else {
        callback(null, result);
      }
    });
  },
};

module.exports = MailNotification;
