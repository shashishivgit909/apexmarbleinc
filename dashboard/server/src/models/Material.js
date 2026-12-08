import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true
    },
    rowNumber: {
      type: Number,
      default: 0
    },
    title: {
      type: String,
      required: [true, 'Material title is required'],
      trim: true,
      index: true
    },
    material: {
      type: String,
      required: [true, 'Material type is required'],
      trim: true,
      index: true
    },
    backlinkUrl: {
      type: String,
      default: '',
      trim: true
    },
    categoryName: {
      type: String,
      default: '',
      trim: true
    },
    image: {
      type: String,
      default: '',
      trim: true
    },
    fallbackImage: {
      type: String,
      default: '',
      trim: true
    },
    images: {
      type: [String],
      default: []
    },
    fallbackImages: {
      type: [String],
      default: []
    },
    batch: {
      type: String,
      default: '',
      trim: true
    },
    rawBatch: {
      type: String,
      default: '',
      trim: true
    },
    dimensions: {
      type: String,
      default: '',
      trim: true
    },
    area: {
      type: String,
      default: '',
      trim: true
    },
    thickness: {
      type: String,
      default: '',
      trim: true
    },
    backsplash: {
      type: String,
      default: '',
      trim: true
    },
    finish: {
      type: String,
      default: '',
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    applications: {
      type: String,
      default: '',
      trim: true
    },
    brand: {
      type: String,
      default: '',
      trim: true,
      index: true
    },
    newArrival: {
      type: String,
      default: '',
      trim: true
    },
    comingSoon: {
      type: String,
      default: '',
      trim: true
    },
    discount: {
      type: String,
      default: '',
      trim: true
    },
    msrp: {
      type: String,
      default: '',
      trim: true
    },
    promoPrice: {
      type: String,
      default: '',
      trim: true
    },
    inventory: {
      type: String,
      default: '',
      trim: true
    },
    tags: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true
  }
);

materialSchema.index({
  title: 'text',
  description: 'text',
  brand: 'text',
  material: 'text',
  applications: 'text',
  batch: 'text'
});

const Material = mongoose.models.Material || mongoose.model('Material', materialSchema);

export default Material;
