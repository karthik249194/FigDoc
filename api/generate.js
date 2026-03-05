export default async function handler(req, res) {
  const { tokens } = req.body;
  const GROQ_API_KEY = process.env.GROQ_API_KEY;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${GROQ_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama3-70b-8192",
      messages: [{ 
        role: "system", 
        content: "Analyze these tokens and provide developer implementation tips in JSON." 
      }, { 
        role: "user", 
        content: JSON.stringify(tokens) 
      }],
      response_format: { type: "json_object" }
    })
  });

  const data = await response.json();
  res.status(200).json(data.choices[0].message.content);
}