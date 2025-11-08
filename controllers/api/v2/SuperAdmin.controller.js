const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt-node');
const fs = require('fs');

const AdminUserCollection = require('../../../collections/adminuser');
const OtpCollection = require('../../../collections/OtpModel');

const config = require('./../../../config');

const { HttpCodes } = require('./../../../helpers/response');

const mail = require('./../../../helpers/mail');

const adminAccountTemplate = require('./../../../emailtemplate/adminAccountTemplate');
const adminForgotPasswordTemplate = require('./../../../emailtemplate/adminForgotPassword');
const adminMFATemplate = require('../../../emailtemplate/adminMFATemplate');

const {
  isPasswordComplex,
  generateComplexPassword,
  timeDiffFunc
} = require('../../../utils');

const createAdmin = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Invalid data' });
    }

    const checkAdmin = await AdminUserCollection.findOne({ email });
    if (checkAdmin) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Admin already exists' });
    }
    const password = generateComplexPassword();

    if (!isPasswordComplex(password)) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Password is not complex enough' });
    }
    const hash = bcrypt.hashSync(password);

    await AdminUserCollection.create({
      name,
      email,
      password: hash,
      role: '6556ff5b41ea3f14900e5a3d'
    });

    const htmlcontent = adminAccountTemplate(name, password);

    const message = {
      to: email,
      subject: 'Admin account creation',
      html: htmlcontent
    };

    mail.send(message, (err, result) => {
      if (err) {
        console.log('ERROR OCCURRED SENDING EMAIL', err);
        return res.status(HttpCodes.INTERNAL_SERVER_ERROR).json({
          message: 'An error occurred'
        });
      }

      return res
        .status(HttpCodes.CREATED)
        .json({ message: 'Admin created successfully' });
    });
  } catch (error) {
    console.log('ERROR OCCURRED CREATING ADMIN', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Invalid data' });
    }

    const admin = await AdminUserCollection.findOne({
      email,
      isBlocked: false
    });

    if (!admin) {
      return res
        .status(HttpCodes.UNAUTHORIZED)
        .json({ message: 'Invalid credentials' });
    }

    if (admin.incorrectPasswordCount >= 5) {
      return res
        .status(HttpCodes.FORBIDDEN)
        .json({ message: 'Account is blocked, send us an email' });
    }
    bcrypt.compare(password, admin.password, async (err, result) => {
      if (err) {
        return res
          .status(HttpCodes.UNAUTHORIZED)
          .json({ message: 'Invalid credentials' });
      }
      if (!result) {
        await AdminUserCollection.updateOne(
          {
            _id: admin._id
          },
          {
            $inc: {
              incorrectPasswordCount: 1
            }
          }
        );
        return res
          .status(HttpCodes.UNAUTHORIZED)
          .json({ message: 'Invalid credentials' });
      }

      await AdminUserCollection.updateOne(
        {
          _id: admin._id
        },
        {
          $set: {
            incorrectPasswordCount: 0
          }
        }
      );

      if (admin.isResetPassword) {
        if (admin.isMFAEnabled) {
          const otp = Math.floor(100000 + Math.random() * 900000);

          await OtpCollection.create({
            userId: admin._id,
            otp: otp.toString(),
            activity: 'mfa'
          });

          const htmlContent = adminMFATemplate(admin.name, otp);

          const message = {
            to: email,
            subject: 'Verify Admin account',
            html: htmlContent
          };

          mail.send(message, (err, result) => {
            if (err) {
              console.log('ERROR OCCURRED SENDING EMAIL', err);
              return res
                .status(HttpCodes.INTERNAL_SERVER_ERROR)
                .json({ message: 'An error occurred' });
            }

            return res
              .status(HttpCodes.CONFLICT)
              .json({ message: 'MFA, enabled. Verify your account' });
          });
        } else {
          const token = jwt.sign(
            { id: admin._id, token_creation_date: new Date().toISOString() },
            config.jwt.admin,
            { expiresIn: '24hr' }
          );

          return res
            .status(HttpCodes.OK)
            .json({ message: 'Login successful', token });
        }
      } else {
        const token = jwt.sign(
          { id: admin._id, token_creation_date: new Date().toISOString() },
          config.jwt.resetPassword,
          { expiresIn: '24hr' }
        );

        return res
          .status(HttpCodes.FORBIDDEN)
          .json({ message: 'Reset your Password', token });
      }
    });
  } catch (error) {
    console.log('ERROR OCCURRED LOGGING IN ADMIN', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const resetAdminPassword = async (req, res) => {
  const userId = req.user.id;
  const { password } = req.body;

  try {
    if (!password) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Password is required' });
    }

    if (!isPasswordComplex(password)) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Password is not complex enough' });
    }

    const hash = bcrypt.hashSync(password);

    await AdminUserCollection.updateOne(
      { _id: userId },
      { password: hash, isResetPassword: true }
    );

    return res
      .status(HttpCodes.OK)
      .json({ message: 'Password reset successfully' });
  } catch (error) {
    console.log('ERROR OCCURRED RESETTING PASSWORD', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Email is required' });
    }

    const admin = await AdminUserCollection.findOne({ email });

    if (!admin) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'Admin not found' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000);

    await OtpCollection.create({
      userId: admin._id,
      otp: otp.toString(),
      activity: 'reset_password'
    });

    const htmlContent = adminForgotPasswordTemplate(admin.name, otp);

    const message = {
      to: email,
      subject: 'Reset Admin password',
      html: htmlContent
    };

    mail.send(message, (err, result) => {
      if (err) {
        console.log('ERROR OCCURRED SENDING EMAIL', err);
        return res.status(HttpCodes.INTERNAL_SERVER_ERROR).json({
          message: 'An error occurred'
        });
      }

      return res
        .status(HttpCodes.OK)
        .json({ message: 'OTP sent successfully' });
    });
  } catch (error) {
    console.log('ERROR OCCURRED SENDING OTP', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { code, email, password } = req.body;

    if (!code || !email || !password) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Invalid data' });
    }

    const admin = await AdminUserCollection.findOne({
      email,
      isBlocked: false
    });
    if (!admin) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'Admin not found' });
    }

    const otp = await OtpCollection.findOne({
      userId: admin._id,
      activity: 'reset_password'
    }).sort({ createdAt: -1 });

    if (!otp) {
      return res.status(HttpCodes.NOT_FOUND).json({ message: 'Invalid code' });
    }

    if (otp.otp != code) {
      await OtpCollection.findByIdAndDelete(otp._id);
      return res.status(HttpCodes.FORBIDDEN).json({ message: 'Invalid code' });
    }

    const isExpired = timeDiffFunc(otp.createdAt, 30);

    if (isExpired) {
      await OtpCollection.findByIdAndDelete(otp._id);
      return res.status(HttpCodes.FORBIDDEN).json({ message: 'OTP expired' });
    }

    if (!isPasswordComplex(password)) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Password is not complex enough' });
    }

    const hash = bcrypt.hashSync(password);

    await AdminUserCollection.updateOne(
      { _id: admin._id },
      { password: hash, isResetPassword: true }
    );

    await OtpCollection.findByIdAndDelete(otp._id);
    return res
      .status(HttpCodes.OK)
      .json({ message: 'Password reset successfully' });
  } catch (error) {
    console.log('ERROR RESETTING PASSWORD', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const revokeAdminPermission = async (req, res) => {
  try {
    const { adminId, isRevoke } = req.body;

    if (!adminId || isRevoke == null) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Admin ID is required' });
    }

    const admin = await AdminUserCollection.findById(adminId);

    if (!admin) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'Admin not found' });
    }

    await AdminUserCollection.updateOne(
      { _id: adminId },
      { $set: { isBlocked: isRevoke } }
    );

    return res
      .status(HttpCodes.OK)
      .json({ message: 'Admin blocked successfully' });
  } catch (error) {
    console.log('ERROR OCCURRED BLOCKING ADMIN', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const setUpMFA = async (req, res) => {
  try {
    const userId = req.user.id;
    const { isMFAEnabled } = req.body;

    if (isMFAEnabled == null) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'isMFAEnabled is required' });
    }

    const admin = await AdminUserCollection.findOne({ _id: userId });

    if (!admin) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'Admin not found' });
    }

    await AdminUserCollection.updateOne(
      { _id: userId },
      { $set: { isMFAEnabled } }
    );

    return res
      .status(HttpCodes.OK)
      .json({ message: 'MFA status updated successfully' });
  } catch (error) {
    console.log('ERROR OCCURRED SENDING OTP', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const verifyMFACode = async (req, res) => {
  const { code, email } = req.body;
  try {
    if (!code || !email) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Invalid data' });
    }

    const admin = await AdminUserCollection.findOne({
      email,
      isBlocked: false
    });

    if (!admin) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'Admin not found' });
    }

    const otp = await OtpCollection.findOne({
      userId: admin._id,
      activity: 'mfa'
    }).sort({ createdAt: -1 });

    if (!otp) {
      return res.status(HttpCodes.NOT_FOUND).json({ message: 'Invalid code' });
    }

    if (otp.otp != code) {
      await OtpCollection.findByIdAndDelete(otp._id);
      return res.status(HttpCodes.FORBIDDEN).json({ message: 'Invalid code' });
    }

    const isExpired = timeDiffFunc(otp.createdAt, 30);

    if (isExpired) {
      await OtpCollection.findByIdAndDelete(otp._id);
      return res.status(HttpCodes.FORBIDDEN).json({ message: 'OTP expired' });
    }

    await OtpCollection.findByIdAndDelete(otp._id);

    const token = jwt.sign(
      { id: admin._id, token_creation_date: new Date().toISOString() },
      config.jwt.admin,
      { expiresIn: '24hr' }
    );

    return res
      .status(HttpCodes.OK)
      .json({ message: 'MFA verified successfully', token });
  } catch (error) {
    console.log('ERROR VERIFYING MFA CODE', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const updateAdminDetails = async (req, res) => {
  try {
    const { adminId, name, email } = req.body;

    if (!adminId || !name || !email) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Invalid data' });
    }

    const admin = await AdminUserCollection.findById(adminId);

    if (!admin) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'Admin not found' });
    }

    await AdminUserCollection.updateOne(
      { _id: adminId },
      { $set: { name, email } }
    );

    return res
      .status(HttpCodes.OK)
      .json({ message: 'Admin details updated successfully' });
  } catch (error) {
    console.log('ERROR OCCURRED UPDATING ADMIN DETAILS', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const getAllAdmins = async (req, res) => {
  try {
    const admins = await AdminUserCollection.find({
      role: '6556ff5b41ea3f14900e5a3d'
    }).select('-password');
    return res.status(HttpCodes.OK).json(admins);
  } catch (error) {
    console.log('ERROR OCCURRED FETCHING ADMINS', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

module.exports = {
  createAdmin,
  adminLogin,
  resetAdminPassword,
  forgotPassword,
  resetPassword,
  revokeAdminPermission,
  verifyMFACode,
  setUpMFA,
  updateAdminDetails,
  getAllAdmins
};
