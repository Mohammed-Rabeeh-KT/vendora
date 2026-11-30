import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, minlength: 10 },
    price: { type: Number, required: true, min: 1 },
    category: {
      type: String,
      required: true,
      enum: ["Electronics", "Vehicles", "Furniture", "Fashion", "Books", "Sports", "Other"],
    },
    imageUrl: { type: String, required: true },
    isSold: { type: Boolean, default: false },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    soldAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
