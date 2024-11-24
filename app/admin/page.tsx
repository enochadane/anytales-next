"use client";
import { useState, useEffect } from "react";
import React from "react";
import Image from "next/image";

export default function Admin() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setLoading] = useState(true);
  const [formData, setFormData] = useState<{ [key: string]: any }>({
    uuid: "",
    engine: "",
    imageNegPrompt: "",
    imagePrompt: "",
    initialOpenAIPrompt: "",
    initialSystemPrompt: "",
    pagePrompt: "",
    pageSystemPrompt: "",
    storyGenPrompt: "",
    storyGenSystemPrompt: "",
    leonardomodel: "",
    leonardoelements: [],
    leonardoelement_1: "",
    leonardoelement_2: "",
    leonardoelement_3: "",
    leonardoelement_4: "",
    leonardoweight_1: "",
    leonardoweight_2: "",
    leonardoweight_3: "",
    leonardoweight_4: "",
    leonardowidth: 0,
    leonardoheight: 0,
    avatarSettings: {},
    createdAt: "",
    updatedAt: "",
  });
  const inputFileRef = React.useRef<HTMLInputElement | null>(null);

  const handleSubmit = async (event: any) => {
    event.preventDefault();

    console.log(formData);

    var processedFormData = new FormData();
    Object.keys(formData).forEach((key) => {
      if (key == "avatarSettings") {
        processedFormData.append(key, JSON.stringify(formData[key]));
      } else {
        processedFormData.append(key, formData[key]);
      }
    });

    if (inputFileRef.current?.files?.length) {
      Object.values(inputFileRef?.current?.files).forEach((file) => {
        processedFormData.append("avatarFile", file);
      });
    }
    console.log(inputFileRef);
    console.log(processedFormData);
    alert("Sent");
    const response = await fetch("/api/settings", {
      method: "POST",
      body: processedFormData,
    });

    const data = await response.json();
    console.log(data);
  };

  const handleInputChange = (event: any) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleAvatarChange = (event: any, uuid: any) => {
    console.log(uuid);
    console.log(event.target.value);
    var oldAvatarSettings = formData.avatarSettings;
    const updKey = event.target.id.substr(0, event.target.id.indexOf("_"));
    const avatarIndex = oldAvatarSettings.findIndex(
      (el: any) => el.uuid == uuid
    );
    console.log(avatarIndex);
    const newAvatarSettings = {
      ...oldAvatarSettings,
      [avatarIndex]: {
        ...oldAvatarSettings[avatarIndex],
        [updKey]: event.target.value,
      },
    };
    console.log(oldAvatarSettings);
    console.log(newAvatarSettings);
    setFormData({
      ...formData,
      avatarSettings: newAvatarSettings,
    });
  };

  useEffect(() => {
    fetch("/api/settings?engine=gpt-4o-mini")
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
        setData(data);
        setFormData({ ...data.settings, avatarSettings: data.avatars });
        setLoading(false);
      });
  }, []);

  if (isLoading) return <p>Loading...</p>;
  if (!data) return <p>No profile data</p>;

  return (
    <div style={{ padding: "5px" }}>
      <h2>Anytales Admin</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor='initialOpenAIPrompt'>Prompt Generating Prompt</label>
          <br />
          <textarea
            name='initialOpenAIPrompt'
            id='initialOpenAIPrompt'
            value={formData.initialOpenAIPrompt}
            onChange={handleInputChange}
            cols={100}
            rows={15}
          />
        </div>
        <div>
          <label htmlFor='initialSystemPrompt'>Describe Prompt Generator</label>
          <br />
          <textarea
            name='initialSystemPrompt'
            id='initialSystemPrompt'
            value={formData.initialSystemPrompt}
            onChange={handleInputChange}
            cols={100}
            rows={3}
          />
        </div>
        <div>
          <label htmlFor='storyGenPrompt'>Story Generating Prompt</label>
          <br />
          <textarea
            name='storyGenPrompt'
            id='storyGenPrompt'
            value={formData.storyGenPrompt}
            onChange={handleInputChange}
            cols={100}
            rows={15}
          />
        </div>
        <div>
          <label htmlFor='storyGenSystemPrompt'>Describe Story Generator</label>
          <br />
          <textarea
            name='storyGenSystemPrompt'
            id='storyGenSystemPrompt'
            value={formData.storyGenSystemPrompt}
            onChange={handleInputChange}
            cols={100}
            rows={3}
          />
        </div>
        <div>
          <label htmlFor='leonardomodel'>Leonardo Model</label>
          <br />
          <select
            name='leonardomodel'
            id='leonardomodel'
            onChange={handleInputChange}
            value={formData.leonardomodel}
          >
            {data["models"]["custom_models"].map((item: any, index: any) => {
              return (
                <option key={index} value={item.id}>
                  {item.name}
                </option>
              );
            })}
          </select>
        </div>
        <div>
          <label htmlFor='leonardoelement_1'>Leonardo Element 1</label>
          <br />
          <select
            name='leonardoelement_1'
            id='leonardoelement_1'
            onChange={handleInputChange}
            value={formData.leonardoelement_1}
          >
            <option value=''>None</option>
            {data["elements"]["loras"].map((item: any, index: any) => {
              return (
                <option key={index} value={item.akUUID}>
                  {item.name}
                </option>
              );
            })}
          </select>
          <input
            type='text'
            name='leonardoweight_1'
            id='leonardoweight_1'
            onChange={handleInputChange}
            style={{ width: "50px" }}
            value={formData.leonardoweight_1}
          />
        </div>

        <div>
          <label htmlFor='leonardoelement_2'>Leonardo Element 2</label>
          <br />
          <select
            name='leonardoelement_2'
            id='leonardoelement_2'
            onChange={handleInputChange}
            value={formData.leonardoelement_2}
          >
            <option value=''>None</option>
            {data["elements"]["loras"].map((item: any, index: any) => {
              return (
                <option key={index} value={item.akUUID}>
                  {item.name}
                </option>
              );
            })}
          </select>
          <input
            type='text'
            name='leonardoweight_2'
            id='leonardoweight_2'
            onChange={handleInputChange}
            style={{ width: "50px" }}
            value={formData.leonardoweight_2}
          />
        </div>

        <div>
          <label htmlFor='leonardoelement_3'>Leonardo Element 3</label>
          <br />
          <select
            name='leonardoelement_3'
            id='leonardoelement_3'
            onChange={handleInputChange}
            value={formData.leonardoelement_3}
          >
            <option value=''>None</option>
            {data["elements"]["loras"].map((item: any, index: any) => {
              return (
                <option key={index} value={item.akUUID}>
                  {item.name}
                </option>
              );
            })}
          </select>
          <input
            type='text'
            name='leonardoweight_3'
            id='leonardoweight_3'
            onChange={handleInputChange}
            style={{ width: "50px" }}
            value={formData.leonardoweight_3}
          />
        </div>
        <div>
          <label htmlFor='leonardoelement_4'>Leonardo Element 4</label>
          <br />
          <select
            name='leonardoelement_4'
            id='leonardoelement_4'
            onChange={handleInputChange}
            value={formData.leonardoelement_4}
          >
            <option value=''>None</option>
            {data["elements"]["loras"].map((item: any, index: any) => {
              return (
                <option key={index} value={item.akUUID}>
                  {item.name}
                </option>
              );
            })}
          </select>
          <input
            type='text'
            name='leonardoweight_4'
            id='leonardoweight_4'
            onChange={handleInputChange}
            style={{ width: "50px" }}
            value={formData.leonardoweight_4}
          />
        </div>
        <div>
          <label htmlFor='pagePrompt'>Image Generating Prompt</label>
          <br />
          <textarea
            name='pagePrompt'
            id='pagePrompt'
            value={formData.pagePrompt}
            onChange={handleInputChange}
            cols={100}
            rows={15}
          />
        </div>
        <div>
          <label htmlFor='pageSystemPrompt'>Image Width</label>
          <br />
          <input
            name='leonardowidth'
            id='leonardowidth'
            value={formData.leonardowidth}
            onChange={handleInputChange}
          />
        </div>
        <div>
          <label htmlFor='pageSystemPrompt'>Image Height</label>
          <br />
          <input
            name='leonardoheight'
            id='leonardoheight'
            value={formData.leonardoheight}
            onChange={handleInputChange}
          />
        </div>
        <div>
          <label htmlFor='pageSystemPrompt'>Describe Image Generator</label>
          <br />
          <textarea
            name='pageSystemPrompt'
            id='pageSystemPrompt'
            value={formData.pageSystemPrompt}
            onChange={handleInputChange}
            cols={100}
            rows={3}
          />
        </div>
        <div>
          <label htmlFor='imagePrompt'>Final Image Prompt</label>
          <br />
          <textarea
            name='imagePrompt'
            id='imagePrompt'
            value={formData.imagePrompt}
            onChange={handleInputChange}
            cols={100}
            rows={15}
          />
        </div>
        <div>
          <label htmlFor='imageNegPrompt'>Negative Image Prompt</label>
          <br />
          <textarea
            name='imageNegPrompt'
            id='imageNegPrompt'
            value={formData.imageNegPrompt}
            onChange={handleInputChange}
            cols={100}
            rows={3}
          />
        </div>
        <div>
          <label htmlFor='avatarUpload'>Avatar Upload (not ready)</label>
          <br />
          <input type='file' name='avatarUpload' ref={inputFileRef} />
        </div>
        <div>
          <table>
            <thead>
              <tr>
                <th></th>
                <th>Hair</th>
                <th>Eyes</th>
                <th>Skin</th>
                <th>Keywords</th>
              </tr>
            </thead>
            <tbody>
              {data.avatars.map((avatar: any, ind: number) => {
                console.log(avatar);
                const fileUrl = `https://stax-assets.s3.us-west-2.amazonaws.com/avatars/${avatar.filename}`;
                return (
                  <tr key={ind}>
                    <td style={{ width: "120px" }}>
                      <img alt={avatar.filename} src={fileUrl} width={100} />
                    </td>
                    <td>
                      <input
                        name={`haircolor[${avatar.uuid}]`}
                        id={`haircolor_${avatar.uuid}`}
                        value={avatar.haircolor}
                        onChange={(e) => handleAvatarChange(e, avatar.uuid)}
                      />
                    </td>
                    <td>
                      <input
                        name={`eyecolor[${avatar.uuid}]`}
                        id={`eyecolor_${avatar.uuid}`}
                        value={avatar.eyecolor}
                        onChange={(e) => handleAvatarChange(e, avatar.uuid)}
                      />
                    </td>
                    <td>
                      <input
                        name={`skincolor[${avatar.uuid}]`}
                        id={`skincolor_${avatar.uuid}`}
                        value={avatar.skincolor}
                        onChange={(e) => handleAvatarChange(e, avatar.uuid)}
                      />
                    </td>
                    <td>
                      <input
                        name={`keywords[${avatar.uuid}]`}
                        id={`keywords_${avatar.uuid}`}
                        value={avatar.skincolor}
                        onChange={(e) => handleAvatarChange(e, avatar.uuid)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <button type='submit'>Submit</button>
      </form>
    </div>
  );
}
