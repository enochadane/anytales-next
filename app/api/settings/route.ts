import { type NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { StoryRepository } from "@/repositories/StoryRepository";
import AdmZip from "adm-zip";

const storyDB = new StoryRepository();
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

  return NextResponse.json(
    { settings: processedSettings, models: modelList, elements: elementList },
    { status: 200 }
  );
};

export const POST = async (req: Request) => {
  const formData = await req.formData();
  //console.log(formData);

  var data = {} as any;
  formData.forEach(function (value, key) {
    if (key != "avatarFile") {
      data[key] = value;
    }
  });
  var json = JSON.stringify(data);
  console.log(json);

  const avatarFile = formData.get("avatarFile") as Blob;
  //const avatarFileData = avatarFile?.arrayBuffer();
  console.log("Avatar Info");
  console.log(avatarFile);
  const buffer = Buffer.from(await avatarFile.arrayBuffer());
  console.log(buffer);
  console.log(JSON.stringify(avatarFile));
  if (buffer) {
    const zip = new AdmZip(buffer);
    var fileList = zip.getEntries();
    //console.log(fileList);
    fileList.forEach(function (zipEntry) {
      console.log(zipEntry.toString()); // outputs zip entries information
      console.log(zipEntry.entryName);
      console.log(zipEntry.getData().toString("utf8"));
    });
  }
  // const data = await req.json();
  // console.log("POST Settings");
  //console.log(data);
  //await storyDB.updateSettings(data);

  return NextResponse.json(
    { message: "success", settings: data },
    { status: 200 }
  );
};
