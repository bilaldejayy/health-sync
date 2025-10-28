import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true, // This creates an index automatically
  },
  password: {
    type: String,
  },
  emailVerified: {
    type: Boolean,
    default: false,
  },
  verificationToken: {
    type: String,
    default: null
  },
  resetToken: {
    type: String,
    default: null
  },
  resetTokenExpiry: {
    type: Date,
    default: null
  },
  provider: {
    type: String,
    default: 'credentials',
  },
  
  // Samsung Health Integration
  samsungHealth: {
    accessToken: { type: String, default: null },
    refreshToken: { type: String, default: null },
    tokenExpiry: { type: Date, default: null },
    lastSynced: { type: Date, default: null },
    isConnected: {
      type: Boolean,
      default: false,
    },
    userId: { type: String, default: null },
  },
}, { 
  timestamps: true,
});

// REMOVE ALL THESE INDEX LINES - they are duplicates
// UserSchema.index({ email: 1 }); // DELETE
// UserSchema.index({ verificationToken: 1 }); // DELETE

export default mongoose.models.User || mongoose.model('User', UserSchema);