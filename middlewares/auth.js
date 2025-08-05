const requireAuth = (req, res, next) => {
  if (req.session.isAuthenticated) {
    return next();
  }
  
  req.session.errorMessage = 'Please log in to access this page';
  res.redirect('/auth/login');
};

const redirectIfAuthenticated = (req, res, next) => {
  if (req.session.isAuthenticated) {
    return res.redirect('/dashboard');
  }
  next();
};

module.exports = {
  requireAuth,
  redirectIfAuthenticated
};
