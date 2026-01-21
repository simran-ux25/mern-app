//user controller
const db = require('../db');

// Create (Register) new user
exports.createUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const sql = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';
    const [result] = await db.query(sql, [name, email, password]);

    res.status(201).json({ id: result.insertId, name, email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get user details by ID
exports.getUserById = async (req, res) => {
  const requestedId = parseInt(req.params.id);
  const loggedInUserId = parseInt(req.user.user_id);
  const isAdmin = req.user.isAdmin === true;

  console.log('Requested User ID:', requestedId);
  console.log('Logged In User ID:', loggedInUserId);
  console.log('Is Admin:', isAdmin);

  // ❌ Prevent unauthorized access
  if (!isAdmin && requestedId !== loggedInUserId) {
    return res.status(403).json({ error: 'Unauthorized access' });
  }

  try {
    const [result] = await db.query(
      'SELECT id, name, email FROM users WHERE id = ?',
      [requestedId]
    );

    if (result.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(result[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.changedPassword = async (req,res) => {

try {

const { userId } = req.params;
const{old_password,new_password} = req.body;

if(!old_password || !new_password){
  return res.status(400).json({message:"both old_password and new_password are required"})
}

const [users] = await db.query("SELECT id, password FROM users WHERE id = ?", [userId]);

if (users.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

const user = users[0];

const isMatch = await bycrypt.compare(old_password,user.password);

if(!isMatch){
  return res.status().json({message:"incoorect old password"});
}

 const hashedPassword = await bcrypt.hash(newPassword, 10);

    // update in DB
    await db.query("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, userId]);

     res.json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("Error changing password:", error);
    res.status(500).json({ message: "Server error while changing password" });
  

}
}

// POST /users/:userId/change-password
exports.changePassword = async (req, res) => {
  try {
    const { userId } = req.params;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: "Both old and new passwords are required" });
    }

    // check if user exists
    const [users] = await db.query("SELECT id, password FROM users WHERE id = ?", [userId]);
    if (users.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = users[0];

    // validate old password
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Old password is incorrect" });
    }

    // hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // update in DB
    await db.query("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, userId]);

    res.json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("Error changing password:", error);
    res.status(500).json({ message: "Server error while changing password" });
  }
};
