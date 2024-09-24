import { NextResponse } from "next/server";
import { StoryRepository } from "@/repositories/StoryRepository";
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const s3Bucket = new S3Client({
  region: "us-west-2",
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
});

export const POST = async (req: Request) => {
  const data = await req.json();
  console.log("Webhook POST");
  // console.log("Data");
  // console.log(data.data);
  // console.log("Data object");
  // console.log(data.data.object);
  // console.log("Data object images");
  console.log(data.data.object.images);

  const storyDB = new StoryRepository();

  const pageObj = await storyDB.getPageByGenerationId(
    data.data.object.images[0].generationId
  );

  await upload(
    data.data.object.images[0].url,
    pageObj.storyUuid,
    pageObj.pageNum
  );

  await storyDB.updateImageUrl(
    data.data.object.images[0].generationId,
    `https://anytalesdev-stories.s3.us-west-2.amazonaws.com/${pageObj.storyUuid}/page${pageObj.pageNum}.mp3`
  );

  return NextResponse.json({ message: "success" }, { status: 200 });
};

const upload = async (url: string, searchUuid: string, pageNum: number) => {
  console.log(url);
  const response = await fetch(url);
  const contentType = response.headers.get("content-type") ?? undefined;
  const contentLength =
    response.headers.get("content-length") != null
      ? Number(response.headers.get("content-length"))
      : undefined;
  console.log(response.body);
  console.log(typeof response.body);
  const buffer = await streamToBuffer(response.body);
  const s3data = new PutObjectCommand({
    Bucket: "anytalesdev-stories",
    Key: `${searchUuid}/page${pageNum}.jpg`,
    Body: buffer,
    ContentType: contentType,
    ContentLength: contentLength,
    ContentEncoding: "base64",
  });
  // console.log(`Send ${photoResults.objects[i].headerInfo.contentId}`)
  // console.log(s3data)
  try {
    await s3Bucket.send(s3data);
    //console.log("Response obtained", s3data);
  } catch (err) {
    console.error("Error in uploading to S3 bucket", err);
    throw err;
  }
};

async function streamToBuffer(readableStream: any) {
  return new Promise((resolve, reject) => {
    const chunks: any = [];
    readableStream.on("data", (data: any) => {
      if (typeof data === "string") {
        // Convert string to Buffer assuming UTF-8 encoding
        chunks.push(Buffer.from(data, "utf-8"));
      } else if (data instanceof Buffer) {
        chunks.push(data);
      } else {
        // Convert other data types to JSON and then to a Buffer
        const jsonData = JSON.stringify(data);
        chunks.push(Buffer.from(jsonData, "utf-8"));
      }
    });
    readableStream.on("end", () => {
      resolve(Buffer.concat(chunks));
    });
    readableStream.on("error", reject);
  });
}
