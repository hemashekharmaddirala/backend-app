const mongoose = require('mongoose');
const BrandName =  mongoose.Schema({
  name: { type: String,
  required: true },
  
  
  email: { type: String,
            required:true }

  
});

module.exports = mongoose.model('name', BrandName);
