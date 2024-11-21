import { type NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { IncomingForm } from "formidable";

import { StoryRepository } from "@/repositories/StoryRepository";
import { NextApiRequest, NextApiResponse } from "next";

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

export const config = {
  api: {
    bodyParser: false,
  },
};

export const POST = async (req: NextApiRequest, res: NextApiResponse) => {
  /*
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
  const avatarFile = formData.get("avatarFile");
  console.log("Avatar Info");
  console.log(avatarFile);
  console.log(JSON.stringify(avatarFile));
  */

  try {
    const data: { fields: any; files: any } = await new Promise(
      (resolve, reject) => {
        const form = new IncomingForm();
        form.parse(req, (err: any, fields: any, files: any) => {
          if (err) reject({ err });
          resolve({ fields, files });
        });
      }
    );

    Object.keys(data.files).forEach((key) => {
      // Here you can handle the file, e.g. save it to disk, upload to cloud storage, etc.
      console.log(`Received file ${key}:`, data.files[key]);
    });
    console.log(data);
    console.log(JSON.stringify(data.fields));
    // console.log("POST Settings");
    //await storyDB.updateSettings(data);
    res.status(200).json({ message: "success", settings: data });
    // return NextResponse.json(
    //   { message: "success", settings: data },
    //   { status: 200 }
    // );
  } catch (error: any) {
    res.status(500).json(error.message);
  }

  // const data = await req.json();
};
