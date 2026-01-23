export const validateSignUp = (req, res, next) => {
  const { username, email, password } = req.body;
  if (!username || username.length < 3) return res.status(400).json({ message: "Username must be 3+ chars" });
  if (!email.includes('@')) return res.status(400).json({ message: "Invalid email format" });
  if (!password || password.length < 6) return res.status(400).json({ message: "Password must be 6+ chars" });
  next();
};