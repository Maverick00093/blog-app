const bcrypt = require('bcrypt');

// Simple credential check (using environment variables)
const checkCredentials = async (username, password) => {
  const adminUsername = process.env.ADMIN_USERNAME;
  const adminPassword = process.env.ADMIN_PASSWORD;
  
  return username === adminUsername && password === adminPassword;
};

const loginPage = (req, res) => {
  res.render('login', {
    title: 'Admin Login',
    isAuthenticated: false
  });
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      req.session.errorMessage = 'Please provide both username and password';
      return res.redirect('/auth/login');
    }
    
    const isValid = await checkCredentials(username, password);
    
    if (!isValid) {
      req.session.errorMessage = 'Invalid credentials';
      return res.redirect('/auth/login');
    }
    
    // Set session
    req.session.isAuthenticated = true;
    req.session.adminUsername = username;
    req.session.successMessage = `Welcome back, ${username}!`;
    
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Login error:', error);
    req.session.errorMessage = 'An error occurred during login';
    res.redirect('/auth/login');
  }
};

const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.redirect('/dashboard');
    }
    
    res.clearCookie('connect.sid'); // Clear session cookie
    res.redirect('/auth/login');
  });
};

module.exports = {
  loginPage,
  login,
  logout
};
