import mongoose from 'mongoose';

const HealthDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  dataType: {
    type: String,
    required: true,
    enum: ['heart_rate', 'steps', 'sleep', 'calories', 'blood_pressure', 'weight'],
  },
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  unit: String,
  timestamp: {
    type: Date,
    required: true,
  },
  source: {
    type: String,
    default: 'samsung_watch',
  },
  device: {
    type: String,
    default: 'Samsung Watch',
  },
}, { timestamps: true });

// Compound index for efficient queries
HealthDataSchema.index({ userId: 1, dataType: 1, timestamp: -1 });

export default mongoose.models.HealthData || mongoose.model('HealthData', HealthDataSchema);