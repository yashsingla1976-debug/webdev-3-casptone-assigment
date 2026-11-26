const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['Reader', 'Author', 'Admin'],
      default: 'Author', // Allows users to post or can choose role at signup
    },
    bio: {
      type: String,
      default: 'Passionate reader and writer on BlogSphere.',
      maxlength: [300, 'Bio cannot exceed 300 characters'],
    },
    avatar: {
      type: String,
      default: '',
    },
    website: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Hash password before saving
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Generate Gravatar or default avatar if none provided
userSchema.pre('save', function () {
  if (!this.avatar) {
    const encodedName = encodeURIComponent(this.name || 'User');
    this.avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodedName}`;
  }
});

module.exports = mongoose.model('User', userSchema);
