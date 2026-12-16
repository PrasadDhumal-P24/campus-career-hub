const mongoose = require("mongoose");

const contactMessageSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
        type: String, required: true, trim: true, lowercase: true, maxlength: 120,
        match: [/^\S+@\S+\.\S+$/, "Enter a valid email address"]
    },
    message: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 }
}, { timestamps: true });

module.exports = mongoose.model("ContactMessage", contactMessageSchema);
