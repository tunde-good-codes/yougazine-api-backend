const express = require('express');
const router = express.Router();
const {
  CreateTemplateCover,
  GetTemplateOptions,
  GetTemplatePrice,
  CreateTemplate,
  GetTemplate,
  GetAllTemplates,
  UpdateTemplate,
  DeleteTemplate
} = require('../../controllers/api/v2/TemplateCover.controllers');
const {
  ClearCart,
  CreateCart,
  DeleteCartItem,
  GetAllCart,
  UpdateCart,
  GetCart
} = require('../../controllers/api/v2/Cart.controller');

const {
  adminLogin,
  createAdmin,
  forgotPassword,
  resetAdminPassword,
  resetPassword,
  revokeAdminPermission,
  verifyMFACode,
  setUpMFA,
  updateAdminDetails,
  getAllAdmins
} = require('../../controllers/api/v2/SuperAdmin.controller');

const {
  CreateOrder,
  UpdatePayment,
  GetAllOrders,
  UpdateOrderStatus,
  DeleteOrder,
  GetOrderById
} = require('../../controllers/api/v2/Order.controller');

const {
  CreateShippingAddress,
  GetAllShippingAddresses,
  DeleteShippingAddress,
  GetShippingAddressById,
  UpdateShippingAddress,
  GetPostalCodeDetails
} = require('../../controllers/api/v2/ShippingAddress.controller');

const {
  getAllUsers,
  getUserById,
  updateUserDisabledState
} = require('../../controllers/api/v2/User.controller');

const signInWithGoogle = require('../../controllers/api/v2/SignInWithGoogle');

const checkAdminAuth = require('../../middleware/check-admin-auth');
const checkAuth = require('../../middleware/check-auth');
const checkResetPasswordToken = require('../../middleware/check-admin-reset-password-auth');
const checkSuperAdminAuth = require('../../middleware/check-super-admin-auth');
const multer = require('multer');

const upload = multer({
  storage: multer.memoryStorage()
});

const uploadMultiple = upload.fields([
  { name: 'pdf', maxCount: 1 },
  { name: 'template_images', maxCount: 10 },
  { name: 'cover_image', maxCount: 1 }
]);

// Template routes
router.post('/template-cover', checkAdminAuth, CreateTemplateCover);
router.get('/template-options', GetTemplateOptions);
router.post('/template-price', GetTemplatePrice);
router.post('/template', checkAdminAuth, uploadMultiple, CreateTemplate);
router.get('/template/:id', checkAdminAuth, GetTemplate);
router.get('/templates', checkAdminAuth, GetAllTemplates);
router.put('/template/:id', checkAdminAuth, uploadMultiple, UpdateTemplate);
router.delete('/template/:id', checkAdminAuth, DeleteTemplate);

// Cart routes
router.post('/cart', checkAuth, CreateCart);
router.get('/cart', checkAuth, GetAllCart);
router.delete('/cart/clear', checkAuth, ClearCart);
router.delete('/cart/:id', checkAuth, DeleteCartItem);
router.put('/cart/:id', checkAuth, UpdateCart);
router.get('/cart/:id', checkAuth, GetCart);

// Super Admin routes
router.post('/super-admin/login', adminLogin);
router.post('/super-admin/forgot-password', forgotPassword);
router.post('/super-admin/reset-password', resetPassword);
router.post(
  '/super-admin/reset-admin-password',
  checkResetPasswordToken,
  resetAdminPassword
);
router.post('/super-admin/verify-mfa', verifyMFACode);

router.post('/super-admin/setup-mfa', checkAdminAuth, setUpMFA);

router.post('/super-admin', checkSuperAdminAuth, createAdmin);
router.post('/super-admin/revoke', checkSuperAdminAuth, revokeAdminPermission);
router.put('/super-admin/update', checkSuperAdminAuth, updateAdminDetails);
router.get('/super-admin', checkSuperAdminAuth, getAllAdmins);

// Social login route
router.post('/auth/google', signInWithGoogle);

//Order/Payment routes
router.post('/order', checkAuth, CreateOrder);

router.get('/order/:orderId', UpdatePayment);

router.get('/admin/orders', checkAdminAuth, GetAllOrders);
router.put('/admin/order/:orderId', checkAdminAuth, UpdateOrderStatus);
router.delete('/admin/order/:orderId', checkAdminAuth, DeleteOrder);
router.get('/admin/order/:orderId', checkAdminAuth, GetOrderById);

// Shipping Address routes

router.post('/shipping-address', checkAuth, CreateShippingAddress);
router.get('/shipping-address', checkAuth, GetAllShippingAddresses);
router.delete('/shipping-address/:id', checkAuth, DeleteShippingAddress);
router.get('/shipping-address/:id', checkAuth, GetShippingAddressById);
router.put('/shipping-address/:id', checkAuth, UpdateShippingAddress);
router.get('/getPostalCodeDetails', GetPostalCodeDetails);

// User routes
router.get('/admin/users', checkAdminAuth, getAllUsers);
router.get('/admin/user/:id', checkAdminAuth, getUserById);
router.put('/admin/user/:id', checkAdminAuth, updateUserDisabledState);

module.exports = router;
