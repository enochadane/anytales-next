"use client";
import { useState, useEffect } from "react";

export default function Admin() {
  const [data, setData] = useState(null);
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
    createdAt: "",
    updatedAt: "",
  });

  const handleSubmit = async (event: any) => {
    event.preventDefault();

    console.log(formData);
    alert("Sent");
    // const response = await fetch('/api/login', {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify(formData),
    // });

    // const data = await response.json();
    // console.log(data);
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
        setFormData(data);
        console.log(formData);
        setLoading(false);
      });
  }, []);

  if (isLoading) return <p>Loading...</p>;
  if (!data) {
    return <p>No profile data</p>;
  } else {
    console.log("Loaded formdata");
    console.log(formData);
  }

  return (
    <div>
      <h2>Anytales Admin</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor='initialOpenAIPrompt'>Prompt Generating Prompt</label>
          <textarea
            name='initialOpenAIPrompt'
            id='initialOpenAIPrompt'
            value={formData.initialOpenAIPrompt}
            onChange={handleInputChange}
          />
        </div>
        <div>
          <label htmlFor='initialSystemPrompt'>Describe Prompt Generator</label>
          <textarea
            name='initialSystemPrompt'
            id='initialSystemPrompt'
            value={formData.initialSystemPrompt}
            onChange={handleInputChange}
          />
        </div>
        <button type='submit'>Submit</button>
      </form>
    </div>
  );
}
