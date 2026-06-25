import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Plus,
  X,
  Calendar,
  Copy,
  Check,
  FileText,
  AlertCircle
} from 'lucide-react';
import { generateContent } from '../utils/gemini';
import { analyzeSEO } from '../utils/seo';

export default function Creator({ apiKey, onAddPost, showToast }) {
  // Generator Inputs
  const [niche, setNiche] = useState('');
  const [contentType, setContentType] = useState('blog');
  const [tone, setTone] = useState('professional');
  const [keywordInput, setKeywordInput] = useState('');
  const [keywords, setKeywords] = useState([]);

  // Output States
  const [isGenerating, setIsGenerating] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  // Schedule Date Input
  const [scheduleDate, setScheduleDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);
    // Format to yyyy-MM-ddThh:mm
    const tzOffset = tomorrow.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(tomorrow - tzOffset)).toISOString().slice(0, 16);
    return localISOTime;
  });

  // Action feedback states
  const [isCopied, setIsCopied] = useState(false);
  const [seoResult, setSeoResult] = useState({ score: 0, checklist: [] });

  // Update SEO analysis whenever title, body, or keywords change
  useEffect(() => {
    const analysis = analyzeSEO(title, body, keywords);
    setSeoResult(analysis);
  }, [title, body, keywords]);

  const handleAddKeyword = (e) => {
    e.preventDefault();
    const cleanKw = keywordInput.trim().toLowerCase();
    if (cleanKw && !keywords.includes(cleanKw)) {
      if (keywords.length >= 5) {
        showToast('Maximum 5 keywords allowed', 'error');
        return;
      }
      setKeywords([...keywords, cleanKw]);
      setKeywordInput('');
    }
  };

  const handleRemoveKeyword = (indexToRemove) => {
    setKeywords(keywords.filter((_, idx) => idx !== indexToRemove));
  };

  const parseAIOutput = (text) => {
    const lines = text.split('\n');
    let generatedTitle = 'Optimized Post';
    let bodyLines = [];

    const firstLine = lines[0] ? lines[0].trim() : '';
    
    // Clean up any leading markdown symbols (hashes or stars)
    const cleanFirstLine = firstLine.replace(/^(?:#+\s*|\*+\s*)+/, '').trim();
    
    // Find the 'title:' prefix case-insensitively
    const prefixIndex = cleanFirstLine.toLowerCase().indexOf('title:');
    
    if (prefixIndex !== -1) {
      // Start searching after 'title:' (length 6)
      let startIndex = prefixIndex + 6;
      // Skip any spaces after the colon
      while (startIndex < cleanFirstLine.length && cleanFirstLine.charAt(startIndex) === ' ') {
        startIndex++;
      }
      generatedTitle = cleanFirstLine.substring(startIndex);
      bodyLines = lines.slice(1);
    } else {
      if (firstLine && firstLine.length < 100) {
        // Strip markdown elements from raw first line
        generatedTitle = cleanFirstLine;
        bodyLines = lines.slice(1);
      } else {
        bodyLines = lines;
      }
    }

    // Strip surrounding brackets and quotes from the final title
    generatedTitle = generatedTitle.replace(/^[\["']|[\]"']$/g, '').trim();

    // Remove leading/trailing blank rows
    let generatedBody = bodyLines.join('\n').trim();
    return { title: generatedTitle, body: generatedBody };
  };

  const simulateTyping = (fullTitle, fullBody) => {
    setIsGenerating(false);
    setTitle('');
    setBody('');

    let titleIndex = 0;
    let bodyIndex = 0;

    const titleInterval = setInterval(() => {
      if (titleIndex < fullTitle.length) {
        const nextChar = fullTitle.charAt(titleIndex);
        setTitle(prev => prev + nextChar);
        titleIndex++;
      } else {
        clearInterval(titleInterval);

        const bodyInterval = setInterval(() => {
          if (bodyIndex < fullBody.length) {
            const nextChunk = fullBody.slice(bodyIndex, bodyIndex + 6);
            setBody(prev => prev + nextChunk);
            bodyIndex += 6;
          } else {
            setBody(fullBody);
            clearInterval(bodyInterval);
          }
        }, 12);
      }
    }, 15);
  };

  const handleGenerate = async () => {
    if (!niche) {
      showToast('Please enter a niche topic', 'error');
      return;
    }

    setIsGenerating(true);
    setTitle('');
    setBody('');

    try {
      const resultText = await generateContent(niche, contentType, tone, keywords, apiKey);
      const parsed = parseAIOutput(resultText);
      simulateTyping(parsed.title, parsed.body);
      showToast('Content successfully generated!', 'success');
    } catch (error) {
      console.error(error);
      setIsGenerating(false);
      showToast(error.message || 'Generation failed', 'error');
    }
  };

  const handleCopy = () => {
    if (!title && !body) return;
    const fullText = `Title: ${title}\n\n${body}`;
    navigator.clipboard.writeText(fullText);
    setIsCopied(true);
    showToast('Copied to clipboard', 'success');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSchedule = () => {
    if (!title || !body) {
      showToast('Please generate or write content first', 'error');
      return;
    }
    if (!scheduleDate) {
      showToast('Select a schedule date', 'error');
      return;
    }

    const postObj = {
      id: Date.now().toString(),
      title,
      body,
      contentType,
      niche,
      keywords,
      seoScore: seoResult.score,
      scheduleDate,
      createdAt: new Date().toISOString(),
      status: 'scheduled'
    };

    onAddPost(postObj);
    showToast('Post scheduled successfully!', 'success');
  };

  const getScoreColorClass = (score) => {
    if (score >= 80) return 'excellent';
    if (score >= 50) return 'average';
    return 'poor';
  };

  return (
    <div className="creator-container">
      {/* Left Column: Form Settings */}
      <div className="glass-card">
        <h3 className="chart-title" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={18} style={{ color: 'var(--accent-cyan)' }} /> Content Blueprint
        </h3>

        <div className="form-group">
          <label className="form-label">Niche / Target Audience</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. organic dog food, software development"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Content Format</label>
          <select
            className="form-select"
            value={contentType}
            onChange={(e) => setContentType(e.target.value)}
          >
            <option value="blog">SEO Blog Article</option>
            <option value="twitter">Twitter / X Thread</option>
            <option value="linkedin">LinkedIn Post</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Tone of Voice</label>
          <select
            className="form-select"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
          >
            <option value="professional">Professional / Authoritative</option>
            <option value="conversational">Conversational / Warm</option>
            <option value="technical">Analytical / Detailed</option>
            <option value="humorous">Humorous / Entertaining</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">SEO Target Keywords (Max 5)</label>
          <form onSubmit={handleAddKeyword} style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., puppy health"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
            />
            <button type="submit" className="btn" style={{ width: 'auto', padding: '0 0.85rem' }}>
              <Plus size={18} />
            </button>
          </form>
          <div className="keyword-tags">
            {keywords.map((kw, index) => (
              <span key={index} className="keyword-tag">
                {kw}
                <button onClick={() => handleRemoveKeyword(index)} className="keyword-remove">
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isGenerating || !niche}
          className="btn"
          style={{ marginTop: '1.5rem' }}
        >
          <Sparkles size={16} />
          {isGenerating ? 'Analyzing & Writing...' : 'Generate with AI'}
        </button>
      </div>

      {/* Right Column: Dynamic Preview and SEO Checker */}
      <div className="creator-preview-container">
        {/* Editor Area */}
        <div className="glass-card editor-area">
          <div className="editor-header">
            <input
              type="text"
              className="editor-title-input"
              placeholder={isGenerating ? 'Drafting title...' : 'Enter post title...'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isGenerating}
            />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={handleCopy}
                className="btn btn-secondary"
                style={{ width: 'auto', padding: '0.4rem 0.6rem' }}
                title="Copy content"
                disabled={isGenerating || (!title && !body)}
              >
                {isCopied ? <Check size={16} style={{ color: 'var(--accent-green)' }} /> : <Copy size={16} />}
              </button>
            </div>
          </div>

          {isGenerating ? (
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(0, 0, 0, 0.15)',
              border: '1px solid var(--border-color)',
              borderRadius: '0.5rem'
            }}>
              <div className="typing-wave">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Gemini is structuring your content...</span>
            </div>
          ) : (
            <textarea
              className="editor-body"
              placeholder="Click 'Generate with AI' to start, or type your content here directly..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          )}

          <div className="editor-footer">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '60%' }}>
              <Calendar size={16} style={{ color: 'var(--text-muted)' }} />
              <input
                type="datetime-local"
                className="form-input"
                style={{ padding: '0.35rem 0.5rem', fontSize: '0.8rem' }}
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
              />
            </div>
            <button
              onClick={handleSchedule}
              disabled={isGenerating || (!title && !body)}
              className="btn"
              style={{ width: '40%', padding: '0.55rem' }}
            >
              Add to Schedule
            </button>
          </div>
        </div>

        {/* SEO Sidebar */}
        <div className="glass-card seo-checklist-card">
          <div className="seo-header">
            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>SEO Optimization</span>
            <div className={`seo-score-badge ${getScoreColorClass(seoResult.score)}`}>
              {seoResult.score}
              <span style={{ fontSize: '0.55rem', fontWeight: 500, color: 'var(--text-muted)', marginTop: '-2px' }}>score</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '0.5rem' }}>
            {seoResult.checklist.map((item) => (
              <div key={item.id} className={`seo-item ${item.passed ? 'pass' : 'fail'}`}>
                <span className="seo-item-icon">
                  {item.passed ? (
                    <Check size={14} strokeWidth={3} />
                  ) : (
                    <AlertCircle size={14} style={{ color: 'var(--text-muted)' }} />
                  )}
                </span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          <div style={{
            marginTop: 'auto',
            padding: '0.75rem',
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid var(--border-color)',
            borderRadius: '0.5rem',
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem'
          }}>
            <span>Word Count: <strong style={{ color: 'var(--text-primary)' }}>{seoResult.wordCount}</strong></span>
            <span>Est. Reading Time: <strong style={{ color: 'var(--text-primary)' }}>{seoResult.readingTime} min</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}
