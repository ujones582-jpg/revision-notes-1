'use client';

import { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import units from './notes.json';
import { notePath } from './library';

function searchable(text: string) {
  return text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '');
}

const topics = units.flatMap(unit => unit.topics);
const noteCount = topics.reduce((total, topic) => total + topic.notes.length, 0);

export default function RevisionLibrary() {
  const [query, setQuery] = useState('');
  const [unitSlug, setUnitSlug] = useState('');
  const terms = searchable(query.trim()).split(/\s+/).filter(Boolean);
  const filteredUnits = units.filter(unit => !unitSlug || unit.slug === unitSlug).map(unit => ({
    ...unit,
    topics: unit.topics.map(topic => ({
      ...topic,
      notes: topic.notes.filter(note => {
        const text = searchable(`Unit ${unit.number} ${unit.title} ${topic.title} ${note.title}`);
        return terms.every(term => text.includes(term));
      }),
    })).filter(topic => topic.notes.length),
  })).filter(unit => unit.topics.length);
  const matches = filteredUnits.flatMap(unit => unit.topics).reduce((total, topic) => total + topic.notes.length, 0);
  const filtering = Boolean(terms.length || unitSlug);

  return (
    <>
      <div className="revision-filters" role="search" aria-label="Filter revision notes">
        <label>
          <span>Search notes</span>
          <span className="revision-search">
            <Search size={18} aria-hidden="true" />
            <input type="search" placeholder="Search by topic or note" value={query}
              onChange={event => setQuery(event.target.value)} />
          </span>
        </label>
        <label>
          <span>Unit</span>
          <select value={unitSlug} onChange={event => setUnitSlug(event.target.value)}>
            <option value="">All units</option>
            {units.map(unit => <option key={unit.slug} value={unit.slug}>{unit.number}. {unit.title}</option>)}
          </select>
        </label>
      </div>
      <p className="revision-count" role="status">
        {filtering ? `${matches} of ${noteCount} notes` : `${units.length} ${units.length === 1 ? 'unit' : 'units'} · ${topics.length} ${topics.length === 1 ? 'topic' : 'topics'} · ${noteCount} ${noteCount === 1 ? 'note' : 'notes'}`}
      </p>
      {filteredUnits.length === 0 && (
        <div className="revision-empty">
          <p>No notes match your filters.</p>
          <button type="button" onClick={() => {setQuery(''); setUnitSlug('');}}>Clear filters</button>
        </div>
      )}
      {filteredUnits.map(unit => (
        <section className="revision-unit" key={unit.slug} aria-labelledby={unit.slug}>
          <h2 id={unit.slug}><span>Unit {unit.number}</span>{unit.title}</h2>
          <div className="revision-topics">
            {unit.topics.map((topic, index) => (
              <details key={`${topic.slug}-${terms.length ? 'search' : 'browse'}`}
                open={terms.length > 0 || (index === 0 && (Boolean(unitSlug) || unit.slug === units[0].slug))}>
                <summary>
                  <h3>
                    <span>{topic.title}</span>
                    <small>{topic.notes.length} {topic.notes.length === 1 ? 'note' : 'notes'}</small>
                    <ChevronDown size={18} aria-hidden="true" />
                  </h3>
                </summary>
                <ul>
                  {topic.notes.map(note => (
                    <li key={note.title}>
                      <a href={notePath(unit.slug, topic.slug, note.slug)}>
                        <span>{note.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
