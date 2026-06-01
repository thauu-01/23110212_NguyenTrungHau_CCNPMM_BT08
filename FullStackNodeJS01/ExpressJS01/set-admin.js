// Script để đặt role admin cho một email cụ thể
// Chạy bằng: node set-admin.js your@email.com
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/user');

const email = process.argv[2];
if (!email) {
  console.log('Usage: node set-admin.js your@email.com');
  process.exit(1);
}

mongoose.connect(process.env.MONGO_DB_URL)
  .then(async () => {
    const user = await User.findOneAndUpdate(
      { email },
      { role: 'admin' },
      { new: true }
    );
    if (!user) {
      console.log(`❌ Không tìm thấy user với email: ${email}`);
    } else {
      console.log(`✅ Đã đặt role admin cho: ${user.name || user.email}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
    }
    mongoose.disconnect();
  })
  .catch(err => {
    console.error('Lỗi kết nối DB:', err.message);
    process.exit(1);
  });
