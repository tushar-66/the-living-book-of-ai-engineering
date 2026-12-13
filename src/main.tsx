import { lazy, Suspense, useEffect, useRef, useState, type SetStateAction } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowLeft, ArrowRight, Cpu, Bookmark, Check, Menu, Moon, Sun, X } from 'lucide-react';
import { chapterNumber, chapters, type ChapterId } from './catalog';
import { CoverArt } from './Diagrams';
import 'katex/dist/katex.min.css';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/inter';
import './style.css';

const lessons = Object.fromEntries(chapters.map(chapter => [chapter.id, lazy(chapter.load)])) as Record<ChapterId, ReturnType<typeof lazy>>;
const groups = [...new Set(chapters.map(chapter => chapter.group))];
const coreChapters = chapters.filter(chapter => chapter.id !== 'local');

function useStored<T,>(key: string, fallback: T) {
  const storageKey = `living-book:${key}`;
  const [value, set] = useState<T>(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) ?? 'null') ?? fallback; }
    catch { return fallback; }
  });
  const update = (action: SetStateAction<T>) => set(action);
  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(value)); } catch { /* Storage can be disabled. */ } }, [storageKey, value]);
  return [value, update] as const;
}

function useRoute() {
  const read = () => location.hash.slice(1);
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const update = () => setRoute(read());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return route;
}

function App() {
  const route = useRoute();
  const index = chapters.findIndex(chapter => chapter.id === route);
  const chapter = chapters[index];
  const [theme, setTheme] = useStored('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const [bookmarks, setBookmarks] = useStored<ChapterId[]>('bookmarks', []);
  const [read, setRead] = useStored<ChapterId[]>('read', []);
  const [last, setLast] = useStored<ChapterId | null>('last', null);
  const [menu, setMenu] = useState(false);
  const main = useRef<HTMLElement>(null);
  const Lesson = chapter && lessons[chapter.id];

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
    if (route === 'contents') document.getElementById('contents')?.scrollIntoView();
    document.title = chapter ? `${chapter.title} · The Living Book of AI Engineering` : 'The Living Book of AI Engineering';
    if (chapter) setLast(chapter.id);
    setMenu(false);
  }, [route, chapter]);

  const readCount = coreChapters.filter(item => read.includes(item.id)).length;
  const progress = Math.round(readCount / coreChapters.length * 100);
  const saved = chapter && bookmarks.includes(chapter.id);
  const resume = chapters.find(item => item.id === last);
  function toggle(set: (action: SetStateAction<ChapterId[]>) => void, id: ChapterId) {
    set(ids => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]);
  }

  return <>
    <a className="skip" href="#book-main" onClick={event => { event.preventDefault(); main.current?.focus(); }}>Skip to main content</a>
    <header className="topbar">
      <button className="icon mobile-menu" aria-label={menu ? 'Close chapter navigation' : 'Open chapter navigation'} aria-expanded={menu} aria-controls="contents-sidebar" onClick={() => setMenu(!menu)}>{menu ? <X size={20}/> : <Menu size={20}/>}</button>
      <a className="brand" href="#home"><span><Cpu size={19}/></span><b>The Living Book</b></a>
      <div className="top-links">
        <a href="#contents" className="desktop-link">Contents</a>
        <a href="#bookmarks" className="icon" aria-label="Bookmarks" title="Bookmarks"><Bookmark size={18}/></a>
        <button className="icon" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}</button>
      </div>
    </header>
    <div className="shell">
      <aside id="contents-sidebar" className={`sidebar ${menu ? 'is-open' : ''}`} onKeyDown={event => { if (event.key === 'Escape') setMenu(false); }}>
        <nav aria-label="Chapter navigation">
          <p className="eyebrow">TABLE OF CONTENTS</p>
          {groups.map(group => <div className="nav-group" key={group}><h2>{group}</h2>
            {chapters.map((item, i) => item.group === group && <a key={item.id} href={`#${item.id}`} aria-current={chapter?.id === item.id ? 'page' : undefined} onClick={() => setMenu(false)}><span>{chapterNumber(i)}</span>{item.title}{read.includes(item.id) && <Check className="ml-auto shrink-0" size={13} aria-label="Read"/>}</a>)}
          </div>)}
        </nav>
        <div className="reading"><div><strong>Reading progress</strong><span>{progress}%</span></div><progress aria-label="Reading progress" value={readCount} max={coreChapters.length}/><small>{readCount} of {coreChapters.length} core chapters read</small></div>
      </aside>
      <main id="book-main" className="main" ref={main} tabIndex={-1}>
        {chapter ? <article className="lesson">
          <div className="lesson-kicker"><a href="#contents"><ArrowLeft size={15}/> Contents</a><button className="icon" aria-label={saved ? 'Remove chapter bookmark' : 'Bookmark chapter'} aria-pressed={saved} onClick={() => toggle(setBookmarks, chapter.id)}><Bookmark size={20} fill={saved ? 'currentColor' : 'none'}/></button></div>
          <p className="eyebrow">{chapter.group} / Chapter {chapterNumber(index)}</p>
          <h1>{chapter.title}</h1><p className="dek">{chapter.subtitle}</p>
          {chapter.requires.length > 0 && <nav className="prerequisites" aria-label="Prerequisites">
            <strong>Builds on</strong>
            {chapter.requires.map(id => <a key={id} href={`#${id}`}>{chapters.find(item => item.id === id)?.title}</a>)}
          </nav>}
          <div className="prose"><Suspense fallback={<p role="status">Opening chapter…</p>}>{Lesson && <Lesson key={chapter.id}/>}</Suspense></div>
          <button className="button" aria-pressed={read.includes(chapter.id)} onClick={() => toggle(setRead, chapter.id)}><Check size={17}/>{read.includes(chapter.id) ? 'Marked as read' : 'Mark as read'}</button>
          <nav className="lesson-nav" aria-label="Adjacent chapters">
            {chapters[index - 1] && <a href={`#${chapters[index - 1].id}`}><ArrowLeft size={16}/>{chapters[index - 1].title}</a>}
            {chapters[index + 1] && <a href={`#${chapters[index + 1].id}`}>{chapters[index + 1].title}<ArrowRight size={16}/></a>}
          </nav>
        </article> : route === 'bookmarks' ? <section className="lesson">
          <p className="eyebrow">YOUR LIBRARY</p><h1>Bookmarks</h1>
          {chapters.some(item => bookmarks.includes(item.id)) ? <div className="index-grid">{chapters.map((item, i) => bookmarks.includes(item.id) && <ChapterCard key={item.id} item={item} index={i}/>)}</div> : <p className="dek">Bookmark a chapter from its reading page to find it here.</p>}
          <a href="#contents" className="button mt-6">Browse chapters <ArrowRight size={16}/></a>
        </section> : <>
          <section className="hero">
            <div className="hero-copy">
              <p className="eyebrow"><span className="ornament" aria-hidden="true">⌁</span> AN INTERACTIVE TECHNICAL TEXTBOOK</p>
              <h1>The Living Book <em>of AI Engineering</em></h1>
              <p className="dek">Start with how machines learn. Work up to language models, semantic search, and a documentation assistant you can build and test.</p>
              <div className="hero-actions"><a className="button" href={`#${resume?.id ?? chapters[0].id}`}>{resume ? 'Continue reading' : 'Start reading'} <ArrowRight size={17}/></a>{resume && resume.id !== chapters[0].id && <a className="text-link" href={`#${chapters[0].id}`}>Start at chapter 1</a>}<a className="text-link" href="#contents">Explore chapters <ArrowDown size={15}/></a></div>
            </div>
            <CoverArt/>
          </section>
          <section className="contents" id="contents">
            <div className="contents-head"><div><p className="eyebrow">THE COURSE</p><h2>Chapter index</h2></div><span>{chapters.length} chapters</span></div>
            <p className="index-note">Read in order for the full tutorial, or jump in and use the prerequisite links to review earlier concepts. The Python examples start with the standard library.</p>
            {groups.map(group => <section className="curriculum-part" key={group}>
              <h3>{group}</h3>
              <div className="index-grid">{chapters.map((item, i) => item.group === group && <ChapterCard key={item.id} item={item} index={i}/>)}</div>
            </section>)}
            <details className="course-history"><summary>Original course history</summary>
              <p>These labels describe the available course history. The tutorial includes newly authored lessons and exercises.</p>
              <ul>{chapters.map(item => 'history' in item && <li key={item.id}><a href={`#${item.id}`}>{item.title}</a><span>{item.history}</span></li>)}</ul>
              <p>Based on the original AI Engineering Roadmap and course notes.</p>
            </details>
          </section>
        </>}
      </main>
    </div>
  </>;
}

function ChapterCard({ item, index }: { item: typeof chapters[number]; index: number }) {
  return <a className="chapter-card" href={`#${item.id}`}><span className="card-number">{chapterNumber(index)}</span><div>{item.id === 'local' && <span className="status">Optional</span>}<h3>{item.title}</h3><p>{item.subtitle}</p></div><ArrowRight className="card-arrow" size={17}/></a>;
}

createRoot(document.getElementById('root')!).render(<App/>);
