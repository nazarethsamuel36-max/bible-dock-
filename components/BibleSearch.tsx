'use client';

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useBible } from '../context/BibleContext';

interface SearchResult {
  type: 'book' | 'chapter' | 'verse';
  book: string;
  chapter?: string;
  verse?: string;
  display: string;
  subtitle: string;
}

export const BibleSearch: React.FC = () => {
  const { state, setSearchQuery, goToReference, goToReferenceLive } = useBible();
  const { bibleIndex, searchQuery } = state;
  
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [inputValue, setInputValue] = useState('');
  const [isCopiedGeneral, setIsCopiedGeneral] = useState(false);
  const [isCopiedTimeSpecific, setIsCopiedTimeSpecific] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const serviceInfo = useMemo(() => {
    const now = new Date();
    const istTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const day = String(istTime.getDate()).padStart(2, '0');
    const month = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(istTime);
    const year = istTime.getFullYear();
    const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(istTime);

    const hour = istTime.getHours();
    let timeSlot = 'Evening';
    if (hour >= 6 && hour < 12) {
      timeSlot = 'Morning';
    } else if (hour >= 12 && hour < 18) {
      timeSlot = 'Afternoon';
    }

    return {
      dateLabel: `${day}-${month}-${year}`,
      weekday,
      timeSlot,
      general: `${day}-${month}-${year} | ${weekday} Service`,
      withTime: `${day}-${month}-${year} | ${weekday} ${timeSlot} Service`,
    };
  }, []);

  const handleCopyText = useCallback(async (text: string, setter: (value: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const tempTextArea = document.createElement('textarea');
      tempTextArea.value = text;
      tempTextArea.setAttribute('readonly', 'true');
      tempTextArea.style.position = 'fixed';
      tempTextArea.style.left = '-9999px';
      document.body.appendChild(tempTextArea);
      tempTextArea.select();
      document.execCommand('copy');
      document.body.removeChild(tempTextArea);
    }

    setter(true);
    window.setTimeout(() => setter(false), 1400);
  }, []);

  // Sync input with state
  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  // Intent-based search routing
  const results = useMemo((): SearchResult[] => {
    if (!bibleIndex || !inputValue.trim()) return [];
    
    const query = inputValue.trim();
    const results: SearchResult[] = [];
    
    // Pattern 1: Book + Chapter + Verse with colon (e.g., "John 3:16")
    const bookChapterVerseMatch = query.match(/^(\d?\s*\w+)\s+(\d+):(\d+)$/i);
    if (bookChapterVerseMatch) {
      const [, book, chapter, verse] = bookChapterVerseMatch;
      const bookName = Object.keys(bibleIndex).find(
        b => b.toLowerCase() === book.trim().toLowerCase()
      );
      if (bookName) {
        results.push({
          type: 'verse',
          book: bookName,
          chapter,
          verse,
          display: `${bookName} ${chapter}:${verse}`,
          subtitle: 'Go to verse'
        });
      }
    }
    
    // Pattern 2: Book + Chapter + Verse without colon (e.g., "John 2 3")
    const bookChapterVerseSpaceMatch = query.match(/^(\d?\s*\w+)\s+(\d+)\s+(\d+)$/i);
    if (bookChapterVerseSpaceMatch) {
      const [, book, chapter, verse] = bookChapterVerseSpaceMatch;
      const bookName = Object.keys(bibleIndex).find(
        b => b.toLowerCase() === book.trim().toLowerCase()
      );
      if (bookName) {
        results.push({
          type: 'verse',
          book: bookName,
          chapter,
          verse,
          display: `${bookName} ${chapter}:${verse}`,
          subtitle: 'Go to verse'
        });
      }
    }
    
    // Pattern 3: Book + Chapter (e.g., "John 3")
    const bookChapterMatch = query.match(/^(\d?\s*\w+)\s+(\d+)$/i);
    if (bookChapterMatch) {
      const [, book, chapter] = bookChapterMatch;
      const bookName = Object.keys(bibleIndex).find(
        b => b.toLowerCase() === book.trim().toLowerCase()
      );
      if (bookName) {
        results.push({
          type: 'chapter',
          book: bookName,
          chapter,
          display: `${bookName} ${chapter}`,
          subtitle: 'Go to chapter'
        });
      }
    }
    
    // Pattern 5: Book only (e.g., "John")
    const bookMatch = query.match(/^(\d?\s*\w+)$/i);
    if (bookMatch) {
      const bookQuery = bookMatch[1].trim().toLowerCase();
      const matchingBooks = Object.keys(bibleIndex).filter(
        b => b.toLowerCase().includes(bookQuery)
      );
      matchingBooks.forEach(bookName => {
        results.push({
          type: 'book',
          book: bookName,
          display: bookName,
          subtitle: bibleIndex[bookName]?.hi || ''
        });
      });
    }
    
    return results;
  }, [bibleIndex, inputValue]);

  const handleSelectResult = useCallback((result: SearchResult) => {
    const isBook = result.type === 'book';
    const isCurrentInputMatching = inputValue.trim().toLowerCase() === result.display.trim().toLowerCase();

    if (isBook && !isCurrentInputMatching) {
      // First time selecting a book: just fill the search bar with book name + space
      const newQuery = `${result.display} `;
      setInputValue(newQuery);
      setSearchQuery(newQuery);
      setSelectedIndex(-1);
      inputRef.current?.focus();
    } else {
      // Second time selecting (or it's a chapter/verse): navigate
      setInputValue(result.display);
      setSearchQuery(result.display);
      setSelectedIndex(-1);
      if (result.book) {
        goToReference(result.book, result.chapter, result.verse);
      }
    }
  }, [inputValue, setSearchQuery, goToReference]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    setSearchQuery(value);
    setSelectedIndex(-1);
  }, [setSearchQuery]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && results[selectedIndex]) {
        handleSelectResult(results[selectedIndex]);
      } else if (results.length > 0) {
        handleSelectResult(results[0]);
      }
    } else if (e.key === 'Escape') {
      setInputValue('');
      setSearchQuery('');
      setSelectedIndex(-1);
    }
  }, [results, selectedIndex, handleSelectResult, setSearchQuery]);

  const handleResultClick = useCallback((result: SearchResult) => {
    handleSelectResult(result);
  }, [handleSelectResult]);

  const handleNavigate = useCallback(() => {
    if (results.length > 0) {
      handleSelectResult(results[0]);
    }
  }, [results, handleSelectResult]);

  return (
    <div className="bible-search-workspace" style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      padding: '12px 14px'
    }}>
      {/* Search Input */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center' }}>
            <span style={{
              position: 'absolute',
              left: '10px',
              color: 'var(--text-muted)',
              fontSize: '14px',
              pointerEvents: 'none',
              lineHeight: 1
            }}>⌕</span>
            <input
              ref={inputRef}
              type="text"
              placeholder="Search Bible..."
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              style={{
                width: '100%',
                height: '36px',
                padding: '0 12px 0 34px',
                fontSize: '13px',
                fontFamily: 'Inter, sans-serif',
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                outline: 'none',
                transition: 'border-color 0.15s'
              }}
            />
          </div>
          <button
            onClick={handleNavigate}
            style={{
              height: '36px',
              padding: '0 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              fontSize: '14px',
              transition: 'background 0.1s, border-color 0.1s'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'var(--bg-hover)';
              e.currentTarget.style.borderColor = 'var(--border-mid)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'var(--bg-card)';
              e.currentTarget.style.borderColor = 'var(--border)';
            }}
            title="Search / Go"
          >
            🔍
          </button>
        </div>
      </div>

      {!inputValue && (
        <>
          <div style={{ marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <textarea
                readOnly
                value={serviceInfo.general}
                rows={1}
                onFocus={(event) => event.currentTarget.select()}
                style={{
                  flex: 1,
                  width: '100%',
                  minHeight: '38px',
                  padding: '10px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  fontFamily: 'Inter, sans-serif',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  resize: 'none',
                  outline: 'none',
                  lineHeight: 1.4,
                  boxSizing: 'border-box'
                }}
              />
              <button
                onClick={() => handleCopyText(serviceInfo.general, setIsCopiedGeneral)}
                style={{
                  height: '38px',
                  padding: '0 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 600,
                  transition: 'background 0.1s, border-color 0.1s'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'var(--bg-hover)';
                  e.currentTarget.style.borderColor = 'var(--border-mid)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'var(--bg-card)';
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
                title="Copy general service title"
              >
                {isCopiedGeneral ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <textarea
                readOnly
                value={serviceInfo.withTime}
                rows={1}
                onFocus={(event) => event.currentTarget.select()}
                style={{
                  flex: 1,
                  width: '100%',
                  minHeight: '38px',
                  padding: '10px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  fontFamily: 'Inter, sans-serif',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  resize: 'none',
                  outline: 'none',
                  lineHeight: 1.4,
                  boxSizing: 'border-box'
                }}
              />
              <button
                onClick={() => handleCopyText(serviceInfo.withTime, setIsCopiedTimeSpecific)}
                style={{
                  height: '38px',
                  padding: '0 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 600,
                  transition: 'background 0.1s, border-color 0.1s'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'var(--bg-hover)';
                  e.currentTarget.style.borderColor = 'var(--border-mid)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'var(--bg-card)';
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
                title="Copy time-based service title"
              >
                {isCopiedTimeSpecific ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Search Results */}
      {results.length > 0 && (
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '8px 0'
        }}>
          {results.map((result, index) => (
            <div
              key={`${result.book}-${result.chapter}-${result.verse}-${index}`}
              onClick={() => handleResultClick(result)}
              onDoubleClick={() => goToReference(result.book, result.chapter, result.verse)}
              style={{
                padding: '10px 14px',
                borderBottom: '1px solid var(--border)',
                cursor: 'pointer',
                transition: 'background 0.1s',
                background: index === selectedIndex ? 'var(--bg-hover)' : 'transparent'
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '3px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{
                    fontSize: '9px',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    padding: '2px 6px',
                    borderRadius: '3px',
                    background: result.type === 'book' ? 'rgba(255,255,255,0.08)' : 'var(--green-dim)',
                    color: result.type === 'book' ? 'var(--text-primary)' : 'var(--green)'
                  }}>
                    {result.type}
                  </span>
                  <span style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    color: 'var(--text-primary)'
                  }}>
                    {result.display}
                  </span>
                </div>
              </div>
              <div style={{
                fontSize: '11px',
                color: 'var(--text-muted)'
              }}>
                {result.subtitle}
              </div>
            </div>
          ))}
          
          {results.length > 0 && (
            <div style={{
              padding: '12px 14px',
              fontSize: '11px',
              color: 'var(--text-muted)',
              textAlign: 'center',
              borderTop: '1px solid var(--border)',
              marginTop: '8px'
            }}>
              Click to navigate
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!inputValue && (
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          color: 'var(--text-muted)',
          fontSize: '13px',
          textAlign: 'center',
          padding: '20px'
        }}>
          <div style={{ fontSize: '32px', opacity: 0.25 }}>📖</div>
          <div>Search for books, chapters, or verses</div>
          <div style={{ fontSize: '11px', marginTop: '8px' }}>
            Try: "John", "John 3", or "John 3:16"
          </div>
        </div>
      )}

      {inputValue && results.length === 0 && (
        <div style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 20px',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '13px'
        }}>
          No results for "<strong>{inputValue}</strong>"
        </div>
      )}
    </div>
  );
};
