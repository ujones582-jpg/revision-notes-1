import React from 'react';
import {createRoot} from 'react-dom/client';
import RevisionLibrary from './notes/RevisionLibrary';
import RevisionArticle, {type RevisionContent} from './notes/RevisionArticle';
import {findRevisionNote, libraryPath, notePath} from './notes/library';
import './notes/revision-notes.css';
import './base.css';

const documents = import.meta.glob('./notes/content/*/*/*.json', {eager: true, import: 'default'});
const pathname = decodeURIComponent(window.location.pathname).replace(/\/$/, '');
const segments = pathname.startsWith(libraryPath + '/') ? pathname.slice(libraryPath.length + 1).split('/') : [];
const entry = findRevisionNote(segments);
const content = documents['./notes/content/' + segments.join('/') + '.json'] as RevisionContent | undefined;
function App() {
  const isArticle = Boolean(entry && content);
  if (isArticle && entry) document.title = 'APStudy · ' + entry.note.title + ' · AP Physics 1';
  return <div className="revision-shell">
    <a className="revision-skip" href="#revision-notes">Skip to revision notes</a>
    <nav className="revision-site-nav" aria-label="APStudy navigation"><div>
      <a href={libraryPath}>APStudy</a><span aria-hidden="true">/</span>
      <a href={libraryPath}>AP Physics 1</a><span aria-hidden="true">/</span>
      <a href={libraryPath}>Revision notes</a>
    </div></nav>
    <main className="revision-main" id="revision-notes" tabIndex={-1}>
      {isArticle && entry && content ? <>
        <div className="revision-running-header"><span>AP Physics 1: Algebra-Based <strong>Revision notes</strong></span></div>
        <article className="revision-article" aria-labelledby="revision-note-title">
          <div className="revision-part-line"><p className="revision-part">Unit {entry.unit.number} · {entry.topic.title}</p></div>
          <div className="revision-stem">
            <h1 id="revision-note-title"><span className="revision-stem-number">{entry.topic.notes.indexOf(entry.note) + 1}.</span>{entry.note.title}</h1>
            <RevisionArticle content={content}/>
          </div>
        </article>
        {entry.topic.notes.length > 1 && <nav className="revision-topic-nav" aria-label={'Notes in ' + entry.topic.title}>
          <details><summary>{entry.topic.title} contents</summary><ol>{entry.topic.notes.map(item =>
            <li key={item.slug}>{item.slug === entry.note.slug ? <span aria-current="page">{item.title}</span> :
              <a href={notePath(entry.unit.slug, entry.topic.slug, item.slug)}>{item.title}</a>}</li>
          )}</ol></details>
        </nav>}
      </> : <>
        <header className="revision-cover"><h1>AP Physics 1:<br/>Algebra-Based</h1><p className="revision-cover-title">Revision notes</p></header>
        <RevisionLibrary/>
      </>}
    </main>
  </div>;
}
createRoot(document.getElementById('root')!).render(<App/>);
