import { defineFunction } from "@aws-amplify/backend";

export const generateImages = defineFunction({
  name: "generate-images",
  entry: "./handler.ts",
});
