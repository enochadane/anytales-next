import { defineBackend } from "@aws-amplify/backend";
import { generateImages } from "./generate-images/resource";

/**
 * @see https://docs.amplify.aws/react/build-a-backend/ to add storage, functions, and more
 */
defineBackend({
  generateImages,
});
