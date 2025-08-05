const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const { requireAuth } = require('../middlewares/auth');

// Public routes
router.get('/blogs', blogController.getAllBlogs);
router.get('/blog/:slug', blogController.getBlogBySlug);

// Admin routes
router.get('/dashboard', requireAuth, blogController.dashboard);
router.get('/admin/blogs/create', requireAuth, blogController.createBlogForm);
router.post('/admin/blogs/create', requireAuth, blogController.createBlog);
router.get('/admin/blogs/edit/:id', requireAuth, blogController.editBlogForm);
router.post('/admin/blogs/edit/:id', requireAuth, blogController.updateBlog);
router.post('/admin/blogs/delete/:id', requireAuth, blogController.deleteBlog);

module.exports = router;
