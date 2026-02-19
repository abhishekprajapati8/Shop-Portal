// const mongoose = require('mongoose');
// const connectDB = async () => {
//   try {
//     await mongoose.connect(
//       'mongodb+srv://abhishek_prajapati8:Mummy9219@cluster0.1opxg3g.mongodb.net/saleDb',
//       {
//         tls: true,
//         tlsAllowInvalidCertificates: true  // ✔ Fix SSL error
//       }
//     );

//     console.log('MongoDB Connected to saleDb');
//   } catch (err) {
//     console.error('DB Connection Error:', err);
//   }
// };
// module.exports = connectDB;

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/saleDb');

    console.log('MongoDB Connected (Local)');
  } catch (err) {
    console.error('DB Connection Error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
