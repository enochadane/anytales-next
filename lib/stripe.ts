import Stripe from "stripe";

// Make sure to set your secret key in the environment variables
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-02-24.acacia",
});

export default stripe;
