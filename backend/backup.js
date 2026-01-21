const mysqldump = require('mysqldump');
require('dotenv').config();
mysqldump({
  connection: {
    host: 'localhost',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  },
  dumpToFile: './backups/data_bank_backup.sql',
})
.then(() => {
  console.log('✅ Backup complete!');
})
.catch(err => {
  console.error('❌ Backup failed:', err.message);
});
