const Blog = require('../models/Blog');

// Display all blogs (public)
const getAllBlogs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 6; // Posts per page
    const skip = (page - 1) * limit;
    
    const totalBlogs = await Blog.countDocuments({ published: true });
    const blogs = await Blog.find({ published: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const totalPages = Math.ceil(totalBlogs / limit);
    
    res.render('blogList', {
      title: 'Latest Blog Posts',
      blogs,
      currentPage: page,
      totalPages,
      isAuthenticated: req.session.isAuthenticated
    });
  } catch (error) {
    console.error('Error fetching blogs:', error);
    req.session.errorMessage = 'Error loading blog posts';
    res.redirect('/');
  }
};

// Display single blog
const getBlogBySlug = async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug, published: true });
    
    if (!blog) {
      return res.status(404).render('404', {
        title: 'Blog Not Found',
        isAuthenticated: req.session.isAuthenticated
      });
    }
    
    res.render('blogDetail', {
      title: blog.title,
      blog,
      isAuthenticated: req.session.isAuthenticated
    });
  } catch (error) {
    console.error('Error fetching blog:', error);
    res.status(500).render('error', {
      title: 'Error',
      isAuthenticated: req.session.isAuthenticated
    });
  }
};

// Admin dashboard
const dashboard = async (req, res) => {
  try {
    const totalBlogs = await Blog.countDocuments();
    const publishedBlogs = await Blog.countDocuments({ published: true });
    const recentBlogs = await Blog.find()
      .sort({ createdAt: -1 })
      .limit(5);
    
    res.render('dashboard', {
      title: 'Admin Dashboard',
      totalBlogs,
      publishedBlogs,
      recentBlogs,
      isAuthenticated: req.session.isAuthenticated,
      adminUsername: req.session.adminUsername
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    req.session.errorMessage = 'Error loading dashboard';
    res.redirect('/blogs');
  }
};

// Show create blog form
const createBlogForm = (req, res) => {
  res.render('blogForm', {
    title: 'Create New Blog Post',
    blog: {},
    isEdit: false,
    isAuthenticated: req.session.isAuthenticated
  });
};

// Create new blog
const createBlog = async (req, res) => {
  try {
    const { title, content, excerpt, tags, published } = req.body;
    
    const blog = new Blog({
      title,
      content,
      excerpt,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      published: published === 'on'
    });
    
    await blog.save();
    req.session.successMessage = 'Blog post created successfully!';
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Create blog error:', error);
    req.session.errorMessage = 'Error creating blog post';
    res.redirect('/admin/blogs/create');
  }
};

// Show edit blog form
const editBlogForm = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    
    if (!blog) {
      req.session.errorMessage = 'Blog post not found';
      return res.redirect('/dashboard');
    }
    
    res.render('blogForm', {
      title: 'Edit Blog Post',
      blog,
      isEdit: true,
      isAuthenticated: req.session.isAuthenticated
    });
  } catch (error) {
    console.error('Edit form error:', error);
    req.session.errorMessage = 'Error loading blog for editing';
    res.redirect('/dashboard');
  }
};

// Update blog
const updateBlog = async (req, res) => {
  try {
    const { title, content, excerpt, tags, published } = req.body;
    
    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,
      {
        title,
        content,
        excerpt,
        tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
        published: published === 'on',
        updatedAt: new Date()
      },
      { new: true, runValidators: true }
    );
    
    if (!updatedBlog) {
      req.session.errorMessage = 'Blog post not found';
      return res.redirect('/dashboard');
    }
    
    req.session.successMessage = 'Blog post updated successfully!';
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Update blog error:', error);
    req.session.errorMessage = 'Error updating blog post';
    res.redirect(`/admin/blogs/edit/${req.params.id}`);
  }
};

// Delete blog
const deleteBlog = async (req, res) => {
  try {
    const deletedBlog = await Blog.findByIdAndDelete(req.params.id);
    
    if (!deletedBlog) {
      req.session.errorMessage = 'Blog post not found';
      return res.redirect('/dashboard');
    }
    
    req.session.successMessage = 'Blog post deleted successfully!';
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Delete blog error:', error);
    req.session.errorMessage = 'Error deleting blog post';
    res.redirect('/dashboard');
  }
};

module.exports = {
  getAllBlogs,
  getBlogBySlug,
  dashboard,
  createBlogForm,
  createBlog,
  editBlogForm,
  updateBlog,
  deleteBlog
};
