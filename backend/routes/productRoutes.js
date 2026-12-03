const express = require('express');
const router = express.Router(); 
const {protect} = require('../middleware/authMiddleware'); 
const {admin} = require('../middleware/adminMiddleware'); 
const {getProducts, createProduct, getProductById, updateProduct, deleteProduct} = require('../controllers/productController'); 
const multer = require('multer'); // help uploading images on cloudinary 
const upload = multer({dest : 'uploads/'}); //make upload folder in local 


router.route('/').get(getProducts).post(protect, admin, upload.single('image'),createProduct); 
router.route('/:id').get(getProductById).put(protect, admin, upload.single('image'), updateProduct).delete(protect, admin, deleteProduct); 

module.exports = router; 
