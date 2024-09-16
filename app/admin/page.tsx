"use client";
import { useState, useEffect } from "react";

export default function Admin() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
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
    createdAt: "",
    updatedAt: "",
  });

  const handleSubmit = async (event: any) => {
    event.preventDefault();

    console.log(formData);
    alert("Sent");
    const response = await fetch("/api/settings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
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

  useEffect(() => {
    fetch("/api/settings?engine=gpt-3.5-turbo")
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
        setData(data);
        setFormData(data.settings);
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
            value={
              formData.leonardoelements[0]
                ? formData.leonardoelements[0]["akUUID"]
                : ""
            }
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
            value={
              formData.leonardoelements[0]
                ? formData.leonardoelements[0]["weight"]
                : ""
            }
          />
        </div>

        <div>
          <label htmlFor='leonardoelement_2'>Leonardo Element 2</label>
          <br />
          <select
            name='leonardoelement_2'
            id='leonardoelement_2'
            onChange={handleInputChange}
            value={
              formData.leonardoelements[1]
                ? formData.leonardoelements[1]["akUUID"]
                : ""
            }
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
            value={
              formData.leonardoelements[1]
                ? formData.leonardoelements[1]["weight"]
                : 0
            }
          />
        </div>

        <div>
          <label htmlFor='leonardoelement_3'>Leonardo Element 3</label>
          <br />
          <select
            name='leonardoelement_3'
            id='leonardoelement_3'
            onChange={handleInputChange}
            value={
              formData.leonardoelements[2]
                ? formData.leonardoelements[2]["akUUID"]
                : 0
            }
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
            value={
              formData.leonardoelements[2]
                ? formData.leonardoelements[2]["weight"]
                : 0
            }
          />
        </div>
        <div>
          <label htmlFor='leonardoelement_4'>Leonardo Element 4</label>
          <br />
          <select
            name='leonardoelement_4'
            id='leonardoelement_4'
            onChange={handleInputChange}
            value={
              formData.leonardoelements[3]
                ? formData.leonardoelements[3]["akUUID"]
                : ""
            }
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
            value={
              formData.leonardoelements[3]
                ? formData.leonardoelements[3]["weight"]
                : 0
            }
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

        <button type='submit'>Submit</button>
      </form>
    </div>
  );
}
