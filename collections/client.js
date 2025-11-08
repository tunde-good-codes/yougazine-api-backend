const mongoose = require('mongoose');

const clientSchema = mongoose.Schema(
    {     
      name: {type: String, required: true, unique : true},
      client_logo: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Client = mongoose.model('Client', clientSchema);

module.exports = Client;