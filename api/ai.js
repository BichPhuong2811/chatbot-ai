export default async function handler(req, res) {
  // Chỉ cho phép POST method
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message } = req.body;
    
    // Kiểm tra input
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Message is required and must be a non-empty string' 
      });
    }

    // Lấy API key từ biến môi trường trên Vercel
    const apiKey = process.env.PERPLEXITY_API_KEY;
    
    if (!apiKey) {
      console.error('PERPLEXITY_API_KEY is not set in environment variables');
      return res.status(500).json({ 
        error: 'Server configuration error: API key missing' 
      });
    }

    console.log('Processing message:', message.substring(0, 50) + '...');
    
    // Gọi Perplexity API
    const response = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-sonar-small-128k',
        messages: [
          {
            role: 'system',
            content: 'Bạn là trợ lý AI hữu ích. Hãy trả lời bằng tiếng Việt một cách tự nhiên, thân thiện và chính xác.'
          },
          {
            role: 'user',
            content: message
          }
        ],
        max_tokens: 1000,
        temperature: 0.7,
        top_p: 0.9,
        stream: false
      }),
    });

    console.log('Perplexity API response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Perplexity API Error:', errorText);
      
      let errorMessage = `API Error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.error?.message || errorJson.error || errorMessage;
      } catch (e) {
        // Giữ nguyên errorMessage nếu không parse được JSON
      }
      
      return res.status(response.status).json({ 
        error: errorMessage 
      });
    }

    const data = await response.json();
    
    // Log một phần response để debug
    console.log('Response received, choices:', data.choices?.length || 0);
    
    if (data.choices && data.choices.length > 0 && data.choices[0].message) {
      const reply = data.choices[0].message.content;
      return res.status(200).json({ 
        reply: reply,
        model: data.model,
        usage: data.usage
      });
    } else {
      console.error('Unexpected response structure:', JSON.stringify(data, null, 2));
      return res.status(500).json({ 
        error: 'Invalid response format from AI service' 
      });
    }
  } catch (err) {
    console.error('Server error:', err);
    return res.status(500).json({ 
      error: 'Internal server error: ' + err.message 
    });
  }
}