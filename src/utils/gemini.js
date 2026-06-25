import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Fallback generator for high-quality mock templates when no API Key is provided.
 */
function generateMockContent(niche, contentType, tone, keywords) {
  const kwList = keywords.length > 0 ? keywords.join(', ') : 'digital marketing, SEO success';
  const capNiche = niche.charAt(0).toUpperCase() + niche.slice(1);
  
  if (contentType === 'twitter') {
    return `Title: How to Dominate ${capNiche} in 2026 🧵

1/ Unleashing the true potential of ${niche} doesn't happen by accident. It requires a strategy, precision, and focus on ${kwList}. Here is a quick breakdown of what actually works right now. 👇

2/ The first pillar is content optimization. If you are not targeting "${keywords[0] || 'relevance'}", you are missing out on 80% of search traffic. Focus on building depth, not just length. 

3/ Next up: user experience. Search engines prioritize sites that load instantly and answer questions immediately. Reduce friction, simplify navigation, and see your rankings soar.

4/ Double down on "${keywords[1] || 'SEO strategy'}". Don't just target high-volume terms; look for long-tail keywords where high-intent buyers are searching.

5/ Thread recap:
✅ Optimize for user search intent
✅ Inject key phrases naturally (e.g. ${kwList})
✅ Build site speed & mobile responsiveness
✅ Target long-tail query groups

What is your biggest bottleneck in ${niche}? Let's chat below! 💬`;
  }
  
  if (contentType === 'linkedin') {
    return `Title: The Future of ${capNiche}: Strategic Growth Playbook

We are witnessing a major shift in how we approach ${niche}. 

Traditional methods are falling short, and companies that fail to adapt are losing market share. If you want to scale your operations, you must build around ${kwList}.

Here are three key insights that will define success:

1. Relevance over Volume
Writing generic content doesn't work anymore. Algorithms favor high-utility articles that answer specific user questions. This is where "${keywords[0] || 'quality SEO'}" comes in.

2. Semantic Optimization
Search engines now understand context better than ever. Make sure your articles naturalize related topics and solve direct user problems.

3. Structured Distribution
Writing the piece is only 30% of the battle. You must repurpose your content into threads, newsletters, and slides to maximize reach.

How is your team adapting to these shifts in ${niche}? 

#${niche.replace(/\s+/g, '')} #DigitalMarketing #SEO #ContentStrategy`;
  }
  
  // Default: Blog Post
  return `Title: The Ultimate Guide to ${capNiche}: Mastering ${keywords[0] || 'SEO'}

## Introduction
Welcome to the definitive guide on **${niche}**. In today's digital landscape, standing out requires more than just launching a website. It requires a laser-focused approach to building value and executing a structured content strategy.

Whether you are a seasoned expert or just getting started, incorporating **${kwList}** into your operational framework is no longer optional—it is a necessity.

---

## Why ${capNiche} Matters Right Now
The landscape is shifting faster than ever. Audience behavior, algorithmic updates, and search mechanics are constantly evolving. 

Here are the main reasons why you need to optimize this channel:
* **Organic Discovery:** Organic search remains the highest-ROI channel for long-term customer acquisition.
* **Authority Building:** Publishing detailed, expert-level resources positions your brand as an industry leader.
* **Compounding Traffic:** A single high-performing blog post can attract qualified leads for months or even years.

---

## 3 Core Pillars of a Successful ${capNiche} Strategy

### 1. Natural Keyword Integration
To rank for terms like *"${keywords[0] || 'niche authority'}"*, you must include them naturally throughout your content. Avoid keyword stuffing at all costs. Instead, integrate keywords into:
* Main headers (H2 and H3)
* The first 100 words of your introduction
* Meta tags and image alt text

### 2. Deep Content Structure
Write comprehensive guides that answer all related questions about ${niche}. Use lists, tables, and short paragraphs to make the content highly readable and accessible.

### 3. Intent-Matching Formatting
Understand whether your target audience is looking for informational guides, transactional pages, or comparative reviews. Align your tone (${tone}) with their search stage to maximize conversion rates.

---

## Conclusion & Next Steps
Success in ${niche} doesn't happen overnight. It is the result of consistent, optimized publishing, rigorous formatting, and continuous updates.

Start by auditing your existing assets, outlining a 30-day content calendar, and focusing on high-intent terms like *"${keywords[1] || 'organic growth'}"*.

What is your main goal for ${niche} this quarter? Let us know in the comments below!`;
}

/**
 * Generate content using Gemini API or fallback
 */
export async function generateContent(niche, contentType, tone, keywords, apiKey) {
  if (!niche) {
    throw new Error('Niche topic is required');
  }

  // Fallback to high quality template if API key is not configured
  if (!apiKey || apiKey.trim() === '') {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    return generateMockContent(niche, contentType, tone, keywords);
  }

  try {
    // Initialize Google Gen AI client
    // Note: The newer @google/generative-ai SDK uses GoogleGenAI or GoogleGenAI class initialization.
    // Let's use the standard initialization:
    // import { GoogleGenAI } from '@google/generative-ai';
    // const ai = new GoogleGenAI({ apiKey });
    // const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
    // If the imported module is different, we can fallback to standard fetch if there is any SDK version mismatch.
    // Let's implement robust SDK initialization with a fallback in case of import variants.
    
    let contentResult = '';
    
    // Create standard prompt
    const prompt = `Write a high-quality, professional, SEO-optimized ${contentType} about "${niche}".
Tone of voice: ${tone}.
Target keywords to include: ${keywords.join(', ')}.
Make sure to structure it using clear markdown headings (##, ###) if it's a blog post, or numbered lists/paragraphs if it's a social media post (like Twitter or LinkedIn).
Crucial: Include a catchy, click-worthy Title on the very first line starting with "Title: [Your Title]".`;

    try {
      const ai = new GoogleGenerativeAI(apiKey);
      const model = ai.getGenerativeModel({ model: 'gemini-2.5-flash' });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      contentResult = response.text() || '';
    } catch (sdkError) {
      console.warn("SDK initialization failed, falling back to Direct REST API fetch...", sdkError);
      
      // Fallback: Direct REST API fetch to ensure it always works regardless of bundler/SDK import quirks
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error?.message || 'Failed to generate content from Gemini API');
      }

      const resData = await response.json();
      contentResult = resData.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }

    if (!contentResult) {
      throw new Error('Empty response received from Gemini API');
    }

    return contentResult;

  } catch (error) {
    console.error('Gemini API Error:', error);
    throw new Error(error.message || 'Error occurred while contacting Gemini API');
  }
}
