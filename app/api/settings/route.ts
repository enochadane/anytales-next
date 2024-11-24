import { type NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { StoryRepository } from "@/repositories/StoryRepository";
import { AvatarRepository } from "@/repositories/AvatarRepository";
import AdmZip from "adm-zip";

const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");

const s3Bucket = new S3Client({
  region: "us-west-2",
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
});

const storyDB = new StoryRepository();
const avatarDB = new AvatarRepository();
const leoAPIKey = "d88aa50d-fcaa-493f-abf0-47fdb60d732b";

export const GET = async (req: NextRequest) => {
  let engine = req.nextUrl.searchParams.get("engine");
  if (!engine) engine = "gpt-3.5-turbo";

  const settingsObj = await storyDB.getStoryPrompts(engine);

  const options = {
    method: "GET",
    headers: {
      accept: "application/json",
      authorization: "Bearer d88aa50d-fcaa-493f-abf0-47fdb60d732b",
    },
  };

  const modelReq = await fetch(
    "https://cloud.leonardo.ai/api/rest/v1/platformModels",
    options
  );
  const modelList = await modelReq.json();

  const elementReq = await fetch(
    "https://cloud.leonardo.ai/api/rest/v1/elements",
    options
  );
  const elementList = await elementReq.json();

  let processedSettings = settingsObj[0];
  processedSettings["leonardoelement_1"] = settingsObj[0].leonardoelements[0]
    ? settingsObj[0].leonardoelements[0].akUUID
    : "";
  processedSettings["leonardoweight_1"] = settingsObj[0].leonardoelements[0]
    ? settingsObj[0].leonardoelements[0].weight
    : 0;
  processedSettings["leonardoelement_2"] = settingsObj[0].leonardoelements[1]
    ? settingsObj[0].leonardoelements[1].akUUID
    : "";
  processedSettings["leonardoweight_2"] = settingsObj[0].leonardoelements[1]
    ? settingsObj[0].leonardoelements[1].weight
    : 0;
  processedSettings["leonardoelement_3"] = settingsObj[0].leonardoelements[2]
    ? settingsObj[0].leonardoelements[2].akUUID
    : "";
  processedSettings["leonardoweight_3"] = settingsObj[0].leonardoelements[2]
    ? settingsObj[0].leonardoelements[2].weight
    : 0;
  processedSettings["leonardoelement_4"] = settingsObj[0].leonardoelements[3]
    ? settingsObj[0].leonardoelements[3].akUUID
    : "";
  processedSettings["leonardoweight_4"] = settingsObj[0].leonardoelements[3]
    ? settingsObj[0].leonardoelements[3].weight
    : 0;

  const avatarList = await avatarDB.getAllAvatars();

  return NextResponse.json(
    {
      settings: processedSettings,
      models: modelList,
      avatars: avatarList,
      elements: elementList,
    },
    { status: 200 }
  );
};

export const POST = async (req: Request) => {
  const formData = await req.formData();
  console.log(formData);

  var data = {} as any;
  formData.forEach(function (value, key) {
    if (key != "avatarFile" && key != "avatarSettings") {
      data[key] = value;
    }
  });
  var json = JSON.stringify(data);
  //console.log(json);

  const avatarSettings = formData.get("avatarSettings") as string;
  console.log(avatarSettings);
  const avatarSettingsObj = JSON.parse(avatarSettings);
  const updateResponse = await avatarDB.updateAllAvatars(avatarSettingsObj);
  const avatarFile = formData.get("avatarFile") as Blob;
  //const avatarFileData = avatarFile?.arrayBuffer();
  //console.log("Avatar Info");
  //console.log(avatarFile);
  let buffer;
  if (avatarFile) {
    buffer = Buffer.from(await avatarFile.arrayBuffer());
  }
  if (buffer) {
    const zip = new AdmZip(buffer);
    var fileList = zip.getEntries();
    //console.log(fileList);
    const s3promises = fileList.map(function (zipEntry) {
      if (!zipEntry.isDirectory && zipEntry.name.charAt(0) != ".") {
        //console.log(zipEntry.toString()); // outputs zip entries information
        const s3data = new PutObjectCommand({
          Bucket: "stax-assets",
          Key: `avatars/${zipEntry.name}`,
          Body: zipEntry.getData(),
        });
        // console.log(`Send ${photoResults.objects[i].headerInfo.contentId}`)
        // console.log(s3data)
        try {
          return avatarDB.addAvatar(zipEntry.name).then((res) => {
            console.log(`Then ${res}`);
            s3Bucket.send(s3data);
          });
          //console.log("Response obtained", s3data);
        } catch (err) {
          console.error("Error in uploading to S3 bucket", err);
          throw err;
        }
      }
    });

    await Promise.all(s3promises);
  }
  // const data = await req.json();
  // console.log("POST Settings");
  //console.log(data);
  await storyDB.updateSettings(data);

  return NextResponse.json(
    { message: "success", settings: data },
    { status: 200 }
  );
};
