import dotenv from "dotenv"
dotenv.config()


if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not defined in environment variables")
}

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables")
}

export const config = {
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    NODE_ENV: process.env.NODE_ENV || "development",
    IMAGEKIT_PRIVATE_KEY: process.env.IMAGEKIT_PRIVATE_KEY || "dummy_imagekit_private_key",
    RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || "rzp_test_dummy_key_id",
    RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || "dummy_razorpay_secret"
}

