const auth = require('./middleware/auth');

console.log('auth:', auth);
console.log('auth module:', auth);
console.log('typeof auth.verifyUser:', typeof auth.verifyUser);
console.log('typeof auth.authenticate:', typeof auth.authenticate);
