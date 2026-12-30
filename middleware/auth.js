exports.requireRole = (role) => (req, res, next) => {
  if (!req.session.user) return res.redirect('/login.html');
  if (req.session.user.role !== role) return res.status(403).send('You do not have access to this page.');
  next();
};
