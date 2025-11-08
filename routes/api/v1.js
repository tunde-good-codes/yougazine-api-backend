'use strict';

const { Router } = require('express');
const ApiBase = require('./base');
const AuthController = require('./../../controllers/api/v1/auth');
const UserController = require('./../../controllers/api/v1/user');

const RoleController = require('./../../controllers/api/v1/role');
const FaqController = require('./../../controllers/api/v1/faq');
const CategoryController = require('./../../controllers/api/v1/category');
const TemplateController = require('../../controllers/api/v1/template');
const ReviewController = require('../../controllers/api/v1/review');
const BlogCategoryController = require('../../controllers/api/v1/blog_category');
const BlogController = require('../../controllers/api/v1/blog');
const ClientController = require('../../controllers/api/v1/client');
const TestimonialController = require('../../controllers/api/v1/testimonial');
const CartController = require('../../controllers/api/v1/cart');
const OrderController = require('../../controllers/api/v1/order');
const PromoCodeController = require('../../controllers/api/v1/promo_codes');
const ShippingMethodController = require('../../controllers/api/v1/shipping_method');
const WishListController = require('../../controllers/api/v1/wish_list');
const ShippingAddressController = require('../../controllers/api/v1/shipping_address');
const AboutUsController = require('../../controllers/api/v1/about_us');
const WhyYouNeedController = require('../../controllers/api/v1/whyyou_need');
const BannerController = require('../../controllers/api/v1/banner');
const EnquiryController = require('../../controllers/api/v1/enquiry');
const ProjectFilesController = require('../../controllers/api/v1/project_files');
const PageController = require('../../controllers/api/v1/page');
const QuantityController = require('../../controllers/api/v1/quantity');
const QualityController = require('../../controllers/api/v1/quality');
const BindingController = require('../../controllers/api/v1/binding');
const TypeController = require('../../controllers/api/v1/type');
const TemplateFolderController = require('../../controllers/api/v1/template_folder');
const ProjectController = require('../../controllers/api/v1/project');
const ProjectFolderController = require('../../controllers/api/v1/project_folder');
const CreatedFilesController = require('../../controllers/api/v1/created_files');
const CommentController = require('../../controllers/api/v1/comment');
const Validators = require('../../validators/api/v1');
const checkAuth = require('../../middleware/check-auth');
const checkAdminAuth = require('../../middleware/check-admin-auth');
const multer = require('multer');
const multerupload = multer({ dest: '' });
const ShareDesignController = require('./../../controllers/api/v1/share-design');
const AdvertController = require('../../controllers/api/v1/adverts');

/**
 * Api Router
 */
class Api extends ApiBase {
  /**
   * @param {Express} app
   * @return {Router}
   */
  constructor(app) {
    super(app);

    /* Start: Validation */
    const {
      login: loginValidator,
      register: registerValidator,
      activateAccount: activateAccountValidator,
      activateResend: activateResendValidator,
      changePassword: changePasswordValidator,
      forgotPassword: forgotPasswordValidator,
      updateUser: updateUserValidator,
      banner: bannerValidator,
      bannerupdate: bannerupdateValidator,
      whyyouneedupdate: whyyouneedupdateValidator,
      aboutusupdate: aboutusupdateValidator,
      shippingmethod: shippingmethodValidator,
      promocode: promocodeValidator,
      testimonial: testimonialValidator,
      client: clientValidator,
      clientupdate: clientupdateValidator,
      blog: blogValidator,
      blogupdate: blogupdateValidator,
      blogcategory: blogcategoryValidator,
      blogcategoryupdate: blogcategoryupdateValidator,
      review: reviewValidator,
      template: templateValidator,
      templateupdate: templateupdateValidator,
      category: categoryValidator,
      categoryupdate: categoryupdateValidator,
      faq: faqValidator,
      faqupdate: faqupdateValidator,
      role: roleValidator,
      roleupdate: roleupdateValidator,
      enquiry: enquiryValidator,
      projectfile: projectfileValidator,
      shareDesign: shareDesignValidator
    } = new Validators();
    /* End: Validation */

    /* Start: Controllers */
    // Auth Controller
    const {
      userlogin,
      createuser,
      changePassword,
      activateAccount,
      forgotPassword,
      resend,
      contactUs,
      submitCareerForm,
      subscribeNewsletter,
      adminlogin
    } = new AuthController(app);

    // User Controller
    const { getAllUser, getUser, updateUser, deleteUser, profileImgUpdate } =
      new UserController(app);

    // Role Controller
    const { getRole, getAllRole, updateRole, createRole, deleteRole } =
      new RoleController(app);

    // Faq Controller
    const { getFaq, getAllFaq, updateFaq, createFaq, deleteFaq } =
      new FaqController(app);

    // Category Controller
    const {
      getCategory,
      getAllCategory,
      updateCategory,
      createCategory,
      deleteCategory,
      uploadCategoryImage
    } = new CategoryController(app);

    // Template Controller
    const {
      createTemplate,
      getAllTemplate,
      updateTemplate,
      getTemplate,
      deleteTemplate,
      uploadTemplatePdfFile,
      uploadTemplatePreviewImages,
      deleteTemplatePreviewImage,
      getTemplateByCategory,
      getFeaturedTemplates,
      getOneTemplateEachCategory,
      getTemplateBySlug,
      getTemplateByCategorySlug,
      uploadTemplateCoverImage,
      deleteTemplateCoverImage
    } = new TemplateController(app);

    // Review Controller
    const {
      createReview,
      getAllReview,
      getReview,
      deleteReview,
      deleteReviewImage,
      updateReviewStatus
    } = new ReviewController(app);

    // Blog Category Controller
    const {
      getBlogCategory,
      getAllBlogCategory,
      updateBlogCategory,
      createBlogCategory,
      deleteBlogCategory
    } = new BlogCategoryController(app);

    // Blog Controller
    const { getBlog, getAllBlog, updateBlog, createBlog, deleteBlog } =
      new BlogController(app);

    // Client Controller
    const {
      getClient,
      getAllClient,
      updateClient,
      createClient,
      deleteClient
    } = new ClientController(app);

    // Testimonial Controller
    const {
      getTestimonial,
      getAllTestimonial,
      updateTestimonial,
      createTestimonial,
      deleteTestimonial
    } = new TestimonialController(app);

    // Cart Controller
    const { createCart, getAllCart, deleteCartItem, clearCart } =
      new CartController(app);

    // Order Controller
    const {
      createOrder,
      getAllOrder,
      updatePayment,
      getOrder,
      getAllOrdersAdmin,
      getOrderAdmin,
      getQuickEstimate,
      createShipping,
      applyPromoCode
    } = new OrderController(app);

    // PromoCode Controller
    const {
      createPromoCode,
      getPromoCode,
      getAllPromoCode,
      updatePromoCode,
      deletePromoCode
    } = new PromoCodeController(app);

    // ShippingMethod Controller
    const {
      createShippingMethod,
      getShippingMethod,
      getAllShippingMethod,
      updateShippingMethod,
      deleteShippingMethod
    } = new ShippingMethodController(app);

    // WishList Controller
    const { createWishList, getWishList, getAllWishList, deleteWishList } =
      new WishListController(app);

    // ShippingAddress Controller
    const {
      createShippingAddress,
      getShippingAddress,
      getAllShippingAddress,
      updateShippingAddress,
      deleteShippingAddress
    } = new ShippingAddressController(app);

    // AboutUs Controller
    const { getAboutUs, updateAboutUs } = new AboutUsController(app);

    // WhyYouNeed Controller
    const { getWhyYouNeed, updateWhyYouNeed } = new WhyYouNeedController(app);

    // Banner Controller
    const { createBanner, getBanner, updateBanner } = new BannerController(app);

    // Enquiry Controller
    const { createEnquiry, getEnquiry, getAllEnquiry, deleteEnquiry } =
      new EnquiryController(app);

    // Project Files Controller
    const {
      createProjectFiles,
      getProjectFiles,
      getAllProjectFiles,
      deleteProjectFile,
      getProjectFolderData
    } = new ProjectFilesController(app);

    // Page Controller
    const { createPage, getPage, getAllPage, updatePage, deletePage } =
      new PageController(app);

    // Quantity Controller
    const {
      createQuantity,
      getQuantity,
      getAllQuantity,
      updateQuantity,
      deleteQuantity
    } = new QuantityController(app);

    // Quality Controller
    const {
      createQuality,
      getQuality,
      getAllQuality,
      updateQuality,
      deleteQuality
    } = new QualityController(app);

    // Binding Controller
    const {
      createBinding,
      getBinding,
      getAllBinding,
      updateBinding,
      deleteBinding
    } = new BindingController(app);

    // Type Controller
    const { createType, getType, getAllType, updateType, deleteType } =
      new TypeController(app);

    // TemplateFolder Controller
    const {
      createTemplateFolder,
      getTemplateFolder,
      getAllTemplateFolder,
      updateTemplateFolder,
      deleteTemplateFolder
    } = new TemplateFolderController(app);

    // Project Controller
    const {
      createProject,
      getProject,
      getAllProject,
      updateProject,
      deleteProject,
      submitProject,
      getAllProjectsAdmin
    } = new ProjectController(app);

    // Project Folder Controller
    const {
      createProjectFolder,
      getProjectFolder,
      getAllProjectFolder,
      deleteProjectFolder,
      submitProjectFolder
    } = new ProjectFolderController(app);

    // Created pdf files Controller
    const { uploadCreatedPdf, getCreatedFiles, approveDraft } =
      new CreatedFilesController(app);

    // Comment Controller
    const { createComment, resolveComment, deleteComment, updateComment } =
      new CommentController(app);

    // share design controller
    const {
      getDesign,
      uploadDesign,
      updateDesignDetails,
      unPublishDesign,
      deleteDesign,
      getAllDesignsByUserId,
      getDesignByUserId,
      getPublicDesigns,
      getComments,
      addComment
    } = new ShareDesignController(app);

    // Adsverts controller
    const { getAlldverts, createAdvert, deleteAdvert } = new AdvertController(
      app
    );

    /* End: Controllers */

    // Auth routes

    this.router.post('/auth/user-login', loginValidator, userlogin);
    this.router.post('/auth/create-user', registerValidator, createuser);
    //this.router.post('/auth/activate-account', activateAccountValidator, activateAccount);
    this.router.post(
      '/auth/forgotpassword',
      forgotPasswordValidator,
      forgotPassword
    );
    this.router.post(
      '/auth/changepassword',
      checkAuth,
      changePasswordValidator,
      changePassword
    );
    this.router.post(
      '/auth/resend-activation-code',
      activateResendValidator,
      resend
    );
    // this.router.get('/auth/activate-account/:token', activateAccount);
    this.router.post('/auth/activate-account', activateAccount);
    this.router.post('/auth/admin-login', loginValidator, adminlogin);
    this.router.post('/contactus', contactUs);
    this.router.post('/submitcareerform', multerupload.any(), submitCareerForm);
    this.router.post('/subscribenewsletter', subscribeNewsletter);

    this.router.get('/all-users', checkAdminAuth, getAllUser);
    this.router.get('/user', checkAuth, getUser);
    this.router.put('/user', checkAuth, updateUserValidator, updateUser);
    this.router.delete('/user', checkAdminAuth, deleteUser);
    this.router.post(
      '/profile-image-update',
      checkAuth,
      multerupload.any(),
      profileImgUpdate
    );

    this.router.post('/createrole', checkAdminAuth, roleValidator, createRole);
    this.router.get('/role/:id', getRole);
    this.router.get('/getallrole', getAllRole);
    this.router.put(
      '/updaterole',
      checkAdminAuth,
      roleupdateValidator,
      updateRole
    );
    this.router.delete('/deleterole/:id', checkAdminAuth, deleteRole);

    this.router.post('/createfaq', checkAdminAuth, faqValidator, createFaq);
    this.router.get('/faq/:id', getFaq);
    this.router.get('/getallfaq', getAllFaq);
    this.router.put(
      '/updatefaq',
      checkAdminAuth,
      faqupdateValidator,
      updateFaq
    );
    this.router.delete('/deletefaq/:id', checkAdminAuth, deleteFaq);

    // this.router.post('/createcategory', checkAdminAuth, multerupload.any(), categoryValidator, createCategory);
    this.router.post(
      '/createcategory',
      checkAdminAuth,
      categoryValidator,
      createCategory
    );
    this.router.get('/category/:id', getCategory);
    this.router.get('/getallcategory', getAllCategory);
    // this.router.put('/updatecategory', checkAdminAuth, multerupload.any(), categoryupdateValidator, updateCategory);
    this.router.put(
      '/updatecategory',
      checkAdminAuth,
      categoryupdateValidator,
      updateCategory
    );
    // this.router.delete('/deletecategory', checkAdminAuth, deleteCategory);
    this.router.delete('/deletecategory/:id', checkAdminAuth, deleteCategory);
    this.router.post(
      '/uploadcategoryimage',
      checkAdminAuth,
      multerupload.any(),
      uploadCategoryImage
    );

    this.router.post(
      '/createtemplate',
      checkAdminAuth,
      multerupload.any(),
      templateValidator,
      createTemplate
    );
    this.router.get('/getalltemplate', getAllTemplate);
    this.router.put(
      '/updatetemplate',
      checkAdminAuth,
      multerupload.any(),
      templateupdateValidator,
      updateTemplate
    );
    this.router.get('/template/:id', getTemplate);
    this.router.get('/templatebyslug/:slug', getTemplateBySlug);
    this.router.delete('/deletetemplate/:id', checkAdminAuth, deleteTemplate);
    this.router.post(
      '/uploadtemplatepdf',
      checkAdminAuth,
      multerupload.any(),
      uploadTemplatePdfFile
    );
    this.router.post(
      '/uploadtemplatepreviewimages',
      checkAdminAuth,
      multerupload.any(),
      uploadTemplatePreviewImages
    );
    this.router.delete(
      '/deletetemplatepreviewimage/:id',
      checkAdminAuth,
      deleteTemplatePreviewImage
    );
    this.router.get('/templatebycategory/:category_id', getTemplateByCategory);
    this.router.get('/featuredtemplates', getFeaturedTemplates);
    this.router.get('/getonetemplateeachcategory', getOneTemplateEachCategory);
    this.router.get('/templatebycategoryslug/:slug', getTemplateByCategorySlug);
    this.router.post(
      '/uploadtemplatecoverimage',
      checkAdminAuth,
      multerupload.any(),
      uploadTemplateCoverImage
    );
    this.router.delete(
      '/deletetemplatecoverimage/:id',
      checkAdminAuth,
      deleteTemplateCoverImage
    );

    this.router.post('/createreview', checkAuth, reviewValidator, createReview);
    this.router.get('/getallreview/:template_id', getAllReview);
    this.router.get('/getreview/:id', getReview);
    this.router.delete('/deletereview/:id', checkAdminAuth, deleteReview);
    this.router.delete(
      '/deletereviewimage/:id',
      checkAdminAuth,
      deleteReviewImage
    );
    this.router.put('/updatereviewstatus', checkAdminAuth, updateReviewStatus);

    this.router.post(
      '/createblogcategory',
      checkAdminAuth,
      blogcategoryValidator,
      createBlogCategory
    );
    this.router.get('/blogcategory/:id', getBlogCategory);
    this.router.get('/getallblogcategory', getAllBlogCategory);
    this.router.put(
      '/updateblogcategory',
      checkAdminAuth,
      blogcategoryupdateValidator,
      updateBlogCategory
    );
    this.router.delete(
      '/deleteblogcategory/:id',
      checkAdminAuth,
      deleteBlogCategory
    );

    this.router.post(
      '/createblog',
      checkAdminAuth,
      multerupload.any(),
      blogValidator,
      createBlog
    );
    this.router.get('/getblog/:id', getBlog);
    this.router.get('/getallblog', getAllBlog);
    this.router.put(
      '/updateblog',
      checkAdminAuth,
      multerupload.any(),
      blogupdateValidator,
      updateBlog
    );
    this.router.delete('/deleteblog/:id', checkAdminAuth, deleteBlog);

    this.router.post(
      '/createclient',
      checkAdminAuth,
      multerupload.any(),
      clientValidator,
      createClient
    );
    this.router.get('/getclient/:id', getClient);
    this.router.get('/getallclient', getAllClient);
    this.router.put(
      '/updateclient',
      checkAdminAuth,
      multerupload.any(),
      clientupdateValidator,
      updateClient
    );
    this.router.delete('/deleteclient/:id', checkAdminAuth, deleteClient);

    this.router.post(
      '/createtestimonial',
      checkAdminAuth,
      multerupload.any(),
      testimonialValidator,
      createTestimonial
    );
    this.router.get('/gettestimonial/:id', getTestimonial);
    this.router.get('/getalltestimonial', getAllTestimonial);
    this.router.put(
      '/updatetestimonial',
      checkAdminAuth,
      multerupload.any(),
      testimonialValidator,
      updateTestimonial
    );
    this.router.delete(
      '/deletetestimonial/:id',
      checkAdminAuth,
      deleteTestimonial
    );

    this.router.post('/createcart', checkAuth, createCart);
    this.router.get('/getallcart', checkAuth, getAllCart);
    this.router.delete('/removecartitem/:id', checkAuth, deleteCartItem);
    this.router.delete('/clearcart', checkAuth, clearCart);

    this.router.post('/createorder', checkAuth, createOrder);
    this.router.get('/getallorder', checkAuth, getAllOrder);
    this.router.put('/updatepayment', checkAuth, updatePayment);
    this.router.get('/getorder/:order_id', checkAuth, getOrder);
    this.router.get('/getallorders', checkAdminAuth, getAllOrdersAdmin);
    this.router.get('/getorderadmin/:order_id', checkAdminAuth, getOrderAdmin);
    this.router.post('/applypromocode', checkAuth, applyPromoCode);

    this.router.post('/getquickestimate', getQuickEstimate);
    this.router.post('/create-shipment', checkAdminAuth, createShipping);

    this.router.post(
      '/createpromocode',
      checkAdminAuth,
      promocodeValidator,
      createPromoCode
    );
    this.router.get('/getpromocode/:id', getPromoCode);
    this.router.get('/getallpromocode', getAllPromoCode);
    this.router.put(
      '/updatepromocode',
      checkAdminAuth,
      promocodeValidator,
      updatePromoCode
    );
    this.router.delete('/deletepromocode/:id', checkAdminAuth, deletePromoCode);

    this.router.post(
      '/createshippingmethod',
      checkAdminAuth,
      shippingmethodValidator,
      createShippingMethod
    );
    this.router.get('/getshippingmethod/:id', getShippingMethod);
    this.router.get('/getallshippingmethod', getAllShippingMethod);
    this.router.put(
      '/updateshippingmethod',
      checkAdminAuth,
      shippingmethodValidator,
      updateShippingMethod
    );
    this.router.delete(
      '/deleteshippingmethod/:id',
      checkAdminAuth,
      deleteShippingMethod
    );

    this.router.post('/createwishlist', checkAuth, createWishList);
    this.router.get('/getwishlist/:id', checkAuth, getWishList);
    this.router.get('/getallwishlist', checkAuth, getAllWishList);
    this.router.delete('/deletewishlist/:id', checkAuth, deleteWishList);

    this.router.post(
      '/createshippingaddress',
      checkAuth,
      createShippingAddress
    );
    this.router.get('/getshippingaddress/:id', checkAuth, getShippingAddress);
    this.router.get('/getallshippingaddress', checkAuth, getAllShippingAddress);
    this.router.put('/updateshippingaddress', checkAuth, updateShippingAddress);
    this.router.delete(
      '/deleteshippingaddress/:id',
      checkAuth,
      deleteShippingAddress
    );

    this.router.get('/getaboutus', getAboutUs);
    this.router.put(
      '/updateaboutus',
      checkAdminAuth,
      aboutusupdateValidator,
      multerupload.any(),
      updateAboutUs
    );

    this.router.get('/getwhyyouneed', getWhyYouNeed);
    this.router.put(
      '/updatewhyyouneed',
      checkAdminAuth,
      whyyouneedupdateValidator,
      multerupload.any(),
      updateWhyYouNeed
    );

    this.router.post(
      '/createbanner',
      checkAdminAuth,
      bannerValidator,
      multerupload.any(),
      createBanner
    );
    this.router.get('/getbanner', getBanner);
    this.router.put(
      '/updatebanner',
      checkAdminAuth,
      bannerupdateValidator,
      multerupload.any(),
      updateBanner
    );

    this.router.post('/createenquiry', enquiryValidator, createEnquiry);
    this.router.get('/getenquiry/:id', getEnquiry);
    this.router.get('/getallenquiry', getAllEnquiry);
    this.router.delete('/deleteenquiry/:id', checkAdminAuth, deleteEnquiry);

    this.router.post(
      '/createprojectfiles',
      checkAuth,
      multerupload.any(),
      projectfileValidator,
      createProjectFiles
    );
    this.router.get(
      '/getprojectfiles/:projectfolder_id',
      checkAuth,
      getProjectFiles
    );
    this.router.get(
      '/getallprojectfiles/:project_id',
      checkAuth,
      getAllProjectFiles
    );
    this.router.delete('/deleteprojectfile/:id', checkAuth, deleteProjectFile);
    this.router.get(
      '/getprojectfolderdata/:projectfolder_id',
      checkAuth,
      getProjectFolderData
    );

    this.router.post(
      '/createpage',
      checkAdminAuth,
      multerupload.any(),
      createPage
    );
    this.router.get('/getpage/:id', getPage);
    this.router.get('/getallpages', getAllPage);
    this.router.put(
      '/updatepage',
      checkAdminAuth,
      multerupload.any(),
      updatePage
    );
    this.router.delete('/deletepage/:id', checkAdminAuth, deletePage);

    this.router.post(
      '/createquantity',
      checkAdminAuth,
      multerupload.any(),
      createQuantity
    );
    this.router.get('/getquantity/:id', getQuantity);
    this.router.get('/getallquantity', getAllQuantity);
    this.router.put(
      '/updatequantity',
      checkAdminAuth,
      multerupload.any(),
      updateQuantity
    );
    this.router.delete('/deletequantity/:id', checkAdminAuth, deleteQuantity);

    this.router.post(
      '/createquality',
      checkAdminAuth,
      multerupload.any(),
      createQuality
    );
    this.router.get('/getquality/:id', getQuality);
    this.router.get('/getallquality', getAllQuality);
    this.router.put(
      '/updatequality',
      checkAdminAuth,
      multerupload.any(),
      updateQuality
    );
    this.router.delete('/deletequality/:id', checkAdminAuth, deleteQuality);

    this.router.post(
      '/createbinding',
      checkAdminAuth,
      multerupload.any(),
      createBinding
    );
    this.router.get('/getbinding/:id', getBinding);
    this.router.get('/getallbinding', getAllBinding);
    this.router.put(
      '/updatebinding',
      checkAdminAuth,
      multerupload.any(),
      updateBinding
    );
    this.router.delete('/deletebinding/:id', checkAdminAuth, deleteBinding);

    this.router.post(
      '/createtype',
      checkAdminAuth,
      multerupload.any(),
      createType
    );
    this.router.get('/gettype/:id', getType);
    this.router.get('/getalltype', getAllType);
    this.router.put(
      '/updatetype',
      checkAdminAuth,
      multerupload.any(),
      updateType
    );
    this.router.delete('/deletetype/:id', checkAdminAuth, deleteType);

    this.router.post(
      '/createtemplatefolder',
      checkAdminAuth,
      multerupload.any(),
      createTemplateFolder
    );
    this.router.get('/gettemplatefolder/:id', getTemplateFolder);
    this.router.get('/getalltemplatefolder/:template_id', getAllTemplateFolder);
    this.router.put(
      '/updatetemplatefolder',
      checkAdminAuth,
      multerupload.any(),
      updateTemplateFolder
    );
    this.router.delete(
      '/deletetemplatefolder/:id',
      checkAdminAuth,
      deleteTemplateFolder
    );

    this.router.post('/createproject', checkAuth, createProject);
    this.router.get('/getproject/:id', checkAuth, getProject);
    this.router.get('/getallproject', checkAuth, getAllProject);
    this.router.put('/updateproject', checkAuth, updateProject);
    this.router.delete('/deleteproject/:id', checkAdminAuth, deleteProject);
    this.router.post('/submitproject', checkAuth, submitProject);
    this.router.get('/getallprojects', checkAdminAuth, getAllProjectsAdmin);

    this.router.post('/createprojectfolder', checkAuth, createProjectFolder);
    this.router.get('/getprojectfolder/:id', checkAuth, getProjectFolder);
    this.router.get(
      '/getallprojectfolder/:project_id',
      checkAuth,
      getAllProjectFolder
    );
    this.router.delete('/deleteprojectfolder/:id', deleteProjectFolder);
    this.router.post('/submitprojectfolder', checkAuth, submitProjectFolder);

    this.router.post('/uploadcreatedpdf', multerupload.any(), uploadCreatedPdf);
    this.router.get('/getcreatedfiles/:id', checkAuth, getCreatedFiles);
    this.router.put('/approvedraft', checkAuth, approveDraft);

    this.router.post('/createcomment', checkAuth, createComment);
    this.router.put('/resolvecomment', checkAuth, resolveComment);
    this.router.delete('/deletecomment/:id', checkAdminAuth, deleteComment);
    this.router.put('/updatecomment', checkAuth, updateComment);
    this.router.post(
      '/upload-design',
      checkAuth,
      multerupload.any(),
      uploadDesign
    );
    this.router.patch('/update-design/:id', checkAuth, updateDesignDetails);
    this.router.post('/unpublish-design/:id', checkAuth, unPublishDesign);
    this.router.get('/get-share-design/:id', getDesign);
    this.router.get('/design/user', checkAuth, getAllDesignsByUserId);
    this.router.get('/design/user/:id', checkAuth, getDesignByUserId);
    this.router.delete('/delete-share-design/:id', checkAuth, deleteDesign);
    this.router.get('/get-public-designs', getPublicDesigns);
    this.router.post('/design/comment/:designId', checkAuth, addComment);
    this.router.get('/design/comments/:designId', getComments);

    this.router.get('/getshippingmethod', getAllShippingMethod);
    this.router.put(
      '/updateshippingmethod',
      checkAdminAuth,
      shippingmethodValidator,
      updateShippingMethod
    );
    this.router.delete(
      '/deleteshippingmethod/:id',
      checkAdminAuth,
      deleteShippingMethod
    );

    this.router.post(
      '/createcategory',
      checkAdminAuth,
      categoryValidator,
      createCategory
    );
    this.router.get('/getcategory/:id', getCategory);

    // advers route
    this.router.post(
      '/createadvert',
      checkAdminAuth,
      multerupload.any(),
      createAdvert
    );
    this.router.get('/getalladverts', getAlldverts);
    this.router.delete('/deleteadvert/:id', checkAdminAuth, deleteAdvert);

    return this.router;
  }

  /**
   * API version
   */
  get VERSION() {
    return '1';
  }
}

module.exports = Api;
