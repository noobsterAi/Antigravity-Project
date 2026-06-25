/**
 * SEO Analyzer Utility
 * Provides text grading and checklisting functionality.
 */

export function analyzeSEO(title = '', body = '', targetKeywords = []) {
  const cleanTitle = title.trim();
  const cleanBody = body.trim();
  
  // 1. Calculate word counts
  const titleWords = cleanTitle ? cleanTitle.split(/\s+/).length : 0;
  const bodyWords = cleanBody ? cleanBody.split(/\s+/).length : 0;
  const totalWords = titleWords + bodyWords;
  
  // 2. Reading time (average 200 words per minute)
  const readingTime = Math.ceil(totalWords / 200);

  // 3. Keyword Checks
  const keywordChecks = targetKeywords.map(keyword => {
    if (!keyword) return { keyword, count: 0, density: 0, inTitle: false, inFirstParagraph: false };
    
    const escapedKeyword = keyword.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedKeyword}\\b`, 'gi');
    
    const bodyMatches = cleanBody.match(regex);
    const bodyCount = bodyMatches ? bodyMatches.length : 0;
    
    const titleMatches = cleanTitle.match(regex);
    const inTitle = titleMatches ? titleMatches.length > 0 : false;
    
    const density = totalWords > 0 ? ((bodyCount / totalWords) * 100).toFixed(2) : '0.00';
    
    // First 100 words check
    const firstParagraph = cleanBody.split(/\s+/).slice(0, 100).join(' ');
    const inFirstParagraph = new RegExp(`\\b${escapedKeyword}\\b`, 'gi').test(firstParagraph);
    
    return {
      keyword,
      count: bodyCount,
      density: parseFloat(density),
      inTitle,
      inFirstParagraph
    };
  });

  // 4. Checklist Grading
  const checklist = [];
  let score = 0;
  let passedCount = 0;

  // Rule 1: Title length check
  const titleLen = cleanTitle.length;
  const isTitleLenValid = titleLen >= 30 && titleLen <= 70;
  checklist.push({
    id: 'title_length',
    label: `Title length is optimal (30-70 chars: current ${titleLen})`,
    passed: isTitleLenValid,
    impact: 15
  });

  // Rule 2: Word Count
  const isWordCountGood = bodyWords >= 300;
  checklist.push({
    id: 'word_count',
    label: `Content is detailed (300+ words: current ${bodyWords})`,
    passed: isWordCountGood,
    impact: 20
  });

  // Rule 3: Keyword in Title
  const hasKeywordInTitle = keywordChecks.some(k => k.inTitle);
  checklist.push({
    id: 'keyword_title',
    label: targetKeywords.length > 0 
      ? 'Primary keyword included in title' 
      : 'Include at least one target keyword in title',
    passed: targetKeywords.length > 0 && hasKeywordInTitle,
    impact: 20
  });

  // Rule 4: Keyword in First Paragraph (First 100 words)
  const hasKeywordInIntro = keywordChecks.some(k => k.inFirstParagraph);
  checklist.push({
    id: 'keyword_intro',
    label: targetKeywords.length > 0
      ? 'Primary keyword used in the introduction'
      : 'Include a keyword in the first 100 words',
    passed: targetKeywords.length > 0 && hasKeywordInIntro,
    impact: 15
  });

  // Rule 5: Keyword Density (Ideal is between 0.5% and 2.5%)
  const densityOptimal = keywordChecks.length > 0 && keywordChecks.every(k => k.density >= 0.5 && k.density <= 2.5);
  checklist.push({
    id: 'keyword_density',
    label: targetKeywords.length > 0
      ? `Keyword density is balanced (0.5% - 2.5%)`
      : 'Maintain optimal keyword density',
    passed: targetKeywords.length > 0 && densityOptimal,
    impact: 15
  });

  // Rule 6: Markdown Headers (Check if body contains H2 or H3 formatting)
  const hasHeaders = /^(##|###)\s+\w+/m.test(cleanBody);
  checklist.push({
    id: 'readability_headers',
    label: 'Utilizes subheadings (h2, h3) for structure',
    passed: hasHeaders,
    impact: 15
  });

  // Calculate weighted score based on completed items
  checklist.forEach(item => {
    if (item.passed) {
      score += item.impact;
      passedCount++;
    }
  });

  // Cap at 100, minimum of 0
  score = Math.min(Math.max(score, 0), 100);

  // If no content is typed, set score to 0
  if (!cleanTitle && !cleanBody) {
    score = 0;
  }

  return {
    wordCount: bodyWords,
    readingTime,
    keywordAnalyses: keywordChecks,
    checklist,
    score
  };
}
