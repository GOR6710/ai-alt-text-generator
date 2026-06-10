// lib/openai.ts - OpenAI integration for image analysis
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export type AltTextStyle = 'descriptive' | 'concise' | 'seo';

const stylePrompts: Record<AltTextStyle, string> = {
  descriptive: 'Generate a detailed, descriptive alt text that accurately describes all important elements in the image. The alt text should be comprehensive and helpful for visually impaired users.',
  concise: 'Generate a concise alt text in 10-15 words or less. Focus on the most important element(s) in the image.',
  seo: 'Generate SEO-optimized alt text that includes relevant keywords naturally while accurately describing the image. Keep it under 125 characters for best SEO practice.'
};

export async function generateAltText(
  imageUrlOrBase64: string,
  style: AltTextStyle = 'descriptive'
): Promise<string> {
  try {
    const imageContent: any = [];
    
    // Check if it's a base64 image or URL
    if (imageUrlOrBase64.startsWith('data:image')) {
      imageContent.push({
        type: 'image_url',
        image_url: { url: imageUrlOrBase64 }
      });
    } else {
      imageContent.push({
        type: 'image_url',
        image_url: { url: imageUrlOrBase64 }
      });
    }
    
    const response = await openai.chat.completions.create({
      model: 'gpt-4-vision-preview',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: stylePrompts[style] },
            ...imageContent
          ]
        }
      ],
      max_tokens: 300,
    });
    
    const altText = response.choices[0].message.content || '';
    return altText.trim();
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error('Failed to generate alt text. Please try again.');
  }
}

export async function evaluateAltTextQuality(
  altText: string,
  imageUrlOrBase64: string
): Promise<number> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4-vision-preview',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Evaluate the quality of this alt text on a scale of 0-100. Consider:
                - Accuracy: Does it accurately describe the image?
                - Completeness: Does it cover important elements?
                - Conciseness: Is it appropriately concise?
                - SEO-friendliness: Does it naturally include relevant keywords?
                
                Alt text to evaluate: "${altText}"
                
                Return ONLY a number between 0 and 100.`
            },
            {
              type: 'image_url',
              image_url: { url: imageUrlOrBase64 }
            }
          ]
        }
      ],
      max_tokens: 50,
    });
    
    const scoreText = response.choices[0].message.content || '50';
    const score = parseInt(scoreText.match(/\d+/)?.[0] || '50');
    return Math.min(100, Math.max(0, score));
  } catch (error) {
    console.error('Quality evaluation error:', error);
    return 50; // Default mid score if evaluation fails
  }
}
