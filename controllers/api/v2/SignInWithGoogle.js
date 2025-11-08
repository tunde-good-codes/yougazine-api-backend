const { OAuth2Client } = require('google-auth-library');
const config = require('./../../../config');
const { HttpCodes } = require('./../../../helpers/response');

const User = require('../../../collections/user');
const jwt = require('jsonwebtoken');

const client = new OAuth2Client(config.social.google.clientID);

module.exports = async (req, res) => {
  try {
    const { idToken } = req.body;
    const ticket = await client.verifyIdToken({
      idToken,
      audience: config.social.google.clientID
    });
    const payload = ticket.getPayload();
    const { email, name } = payload;
    const [firstName, lastName] = name.split(' ');

    const authToken = jwt.sign({ email }, config.jwt.key, {
      expiresIn: '24hr'
    });

    const user = await User.findOne({
      email: email
    }).select('-password');

    if (user) {
      if (!user.isGoogleSignIn) {
        await User.updateOne({ email: email }, { isGoogleSignIn: true });
      }
      return res.status(HttpCodes.CREATED).json({ token: authToken, user });
    } else {
      const user = await User.create({
        email: email,
        first_name: firstName,
        last_name: lastName,
        role: '6556ff5b41ea3f14900e5a3d',
        isGoogleSignIn: true
      }).select('-password');
      return res.status(200).json({ token: authToken, user });
    }
  } catch (error) {
    return res.status(HttpCodes.BAD_REQUEST).json({ message: 'Invalid Token' });
  }
};
