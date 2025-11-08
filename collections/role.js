const mongoose = require('mongoose');

const roleSchema = mongoose.Schema(
    {
        name: {type: String},
        created_at: {type: Date},
        updated_at: {type: Date}
    }
);

const Role = mongoose.model('Role', roleSchema);

module.exports = Role;