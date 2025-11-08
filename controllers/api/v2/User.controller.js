const User = require('../../../collections/user');

const { PageInfo } = require('../../../utils/index');

const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const users = await User.find()
      .skip((parseInt(page) - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const totalUsers = await User.countDocuments();
    const pageInfo = new PageInfo(totalUsers, limit, parseInt(page));

    res.status(200).json({
      success: true,
      data: users,
      pageInfo: pageInfo
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const updateUserDisabledState = async (req, res) => {
  try {
    const { id } = req.params;
    let { isDisabled } = req.body;
    isDisabled = isDisabled == true;
    const user = await User.findByIdAndUpdate(
      id,
      { isDisabled },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(201).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUserDisabledState
};
