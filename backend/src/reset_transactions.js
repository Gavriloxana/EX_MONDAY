const mongoose = require('mongoose');
const Transaction = require('./models/Transaction');

const mongoUri = process.env.MONGO_URI || 'mongodb://mongo_db:27017/Competency-test-db';

console.log('Connecting to database...');
mongoose.connect(mongoUri)
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    try {
      const count = await Transaction.countDocuments();
      console.log(`Found ${count} transactions.`);
      
      const result = await Transaction.deleteMany({});
      console.log(`✅ Deleted ${result.deletedCount} transactions.`);
      console.log('History has been cleared. Please borrow/return a new book to test.');
    } catch (err) {
      console.error('❌ Error clearing transactions:', err);
    } finally {
      mongoose.disconnect();
      process.exit();
    }
  })
  .catch(err => {
    console.error('❌ Connection error:', err);
    process.exit(1);
  });
