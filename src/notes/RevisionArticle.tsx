import 'katex/dist/katex.min.css';
import { renderRevisionMath } from './render-math';
import { Fragment, type ReactNode } from 'react';

type Image = {src: string; alt: string; width: number; height: number; displayWidth?: number};
type EquationCategory = 'reference' | 'derived' | 'extension';
type Formula = {latex: string; mathml: string; category?: EquationCategory};
type Text = {html: string; parts?: ({html: string} | Image | Formula)[]};
type Block = {context?: string} & (
  | {type: 'heading'; level: number; text: string}
  | ({type: 'paragraph' | 'caption'} & Text)
  | ({type: 'bullet'; depth?: number} & Text)
  | {type: 'equation'; mathml: string; latex?: string; category?: EquationCategory}
  | {type: 'choices'; options: {label: string; mathml: string}[]}
  | ({type: 'figure'; kind?: 'diagram' | 'equation' | 'table'} & Image)
);
export type RevisionContent = {title: string; pages: {number: number; blocks: Block[]}[]};

// The ingestion process escapes source text, then adds only these phrasing elements.
function safeText(html: string) {
  return {__html: html.replace(/<(?!\/?(?:strong|em|sub|sup)>|br\s*\/?>)/gi, '&lt;')};
}

function NoteImage({image, inline = false}: {image: Image; inline?: boolean}) {
  return (
    <img className={inline ? 'revision-inline-math' : undefined}
      src={image.src} alt={image.alt} width={image.width} height={image.height}
      style={{width: image.displayWidth ?? image.width}}
      loading="lazy" decoding="async" />
  );
}

function InlineText({block}: {block: Text}) {
  if (!block.parts?.length) return <span dangerouslySetInnerHTML={safeText(block.html)} />;
  return <>{block.parts.map((part, i) => {
    if ('src' in part) return <NoteImage key={i} image={part} inline />;
    if ('latex' in part) return <span key={i} className="revision-inline-math"
      data-equation-category={part.category}
      dangerouslySetInnerHTML={{__html: renderRevisionMath(part.mathml, part.latex)}} />;
    return <span key={i} dangerouslySetInnerHTML={safeText(part.html)} />;
  })}</>;
}

type Bullet = Extract<Block, {type: 'bullet'}>;
type ListItem = {block: Bullet; items: ListItem[]};

function nestBullets(blocks: Bullet[]) {
  const roots: ListItem[] = [];
  const ancestors: ListItem[] = [];
  for (const block of blocks) {
    while (ancestors.length && (ancestors[ancestors.length - 1].block.depth ?? 0) >= (block.depth ?? 0)) ancestors.pop();
    const item: ListItem = {block, items: []};
    const parent = ancestors[ancestors.length - 1];
    (parent?.items ?? roots).push(item);
    ancestors.push(item);
  }
  return roots;
}

function BulletList({items}: {items: ListItem[]}) {
  return (
    <ul>{items.map(({block, items: children}, i) => (
      <li key={i}><InlineText block={block} />{children.length > 0 && <BulletList items={children} />}</li>
    ))}</ul>
  );
}

function WorkedParagraph({block}: {block: Text}) {
  const first = block.parts?.[0];
  const html = first && 'html' in first ? first.html : block.html;
  const label = html.match(/^<strong>(\([A-E]\)|[A-E]\.)(?=<\/strong>|\s)/);
  if (!label) return <p><InlineText block={block} /></p>;
  const remaining = html.replace(label[0], '<strong>').replace(/^<strong><\/strong>\s*/, '');
  const rest = first && 'html' in first
    ? {...block, parts: [{html: remaining}, ...block.parts!.slice(1)]}
    : {...block, html: remaining};
  return <p className="revision-option"><b>{label[1]}</b><span><InlineText block={rest} /></span></p>;
}

function renderBlocks(blocks: Block[], figureNumbers: Map<Block, number>): ReactNode[] {
  const rendered: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const key = i;
    if (block.type === 'heading') {
      const Heading = block.level === 2 ? 'h2' : 'h3';
      rendered.push(<Heading key={key}>{block.text}</Heading>);
    } else if (block.type === 'bullet') {
      const bullets: Bullet[] = [block];
      while (blocks[i + 1]?.type === 'bullet') bullets.push(blocks[++i] as Bullet);
      rendered.push(<BulletList key={key} items={nestBullets(bullets)} />);
    } else if (block.type === 'choices') {
      rendered.push(<ol className="revision-choices" aria-label="Answer choices" key={key}>
        {block.options.map(option => <li key={option.label}>
          <b>({option.label})</b>
          <span className="revision-choice-math" dangerouslySetInnerHTML={{__html: renderRevisionMath(option.mathml)}} />
        </li>)}
      </ol>);
    } else if (block.type === 'equation') {
      const category = block.category;
      rendered.push(<div className={`revision-display-equation${category ? ` revision-equation--${category}` : ' revision-equation--plain'}`}
        data-equation-category={category} key={key} dangerouslySetInnerHTML={{__html: renderRevisionMath(block.mathml, block.latex, true)}} />);
    } else if (block.type === 'figure') {
      const captions: Text[] = [];
      while (blocks[i + 1]?.type === 'caption') captions.push(blocks[++i] as Text);
      rendered.push(
        <figure key={key} className={`revision-figure revision-${block.kind ?? 'diagram'}`}>
          {figureNumbers.has(block) && <strong className="revision-figure-label">Figure {figureNumbers.get(block)}</strong>}
          <NoteImage image={block} />
          {captions.length > 0 && <figcaption>{captions.map((caption, index) => (
            <Fragment key={index}>{index > 0 && ' '}<InlineText block={caption} /></Fragment>
          ))}</figcaption>}
        </figure>,
      );
    } else if (block.type === 'paragraph' && block.context === 'worked-example') {
      rendered.push(<WorkedParagraph key={key} block={block} />);
    } else {
      rendered.push(<p key={key} className={block.type === 'caption' ? 'revision-caption' : undefined}><InlineText block={block} /></p>);
    }
  }
  return rendered;
}

function headingKey(text: string) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
}

export default function RevisionArticle({content}: {content: RevisionContent}) {
  const blocks = content.pages.flatMap(page => page.blocks);
  const first = blocks[0];
  if (first?.type === 'heading' && headingKey(first.text) === headingKey(content.title)) blocks.shift();
  const includesEquations = blocks.some(block => block.type === 'equation');

  const figureNumbers = new Map<Block, number>();
  for (const block of blocks) {
    if (block.type === 'figure' && (block.kind ?? 'diagram') === 'diagram') {
      figureNumbers.set(block, figureNumbers.size + 1);
    }
  }

  const sections: {context?: string; blocks: Block[]}[] = [];
  for (const block of blocks) {
    const previous = sections[sections.length - 1];
    if (previous && previous.context === block.context) previous.blocks.push(block);
    else sections.push({context: block.context, blocks: [block]});
  }

  return (
    <div className="revision-prose">{includesEquations && <aside className="revision-equation-key" aria-label="Equation color key">
      <span><i className="revision-equation-key__swatch revision-equation-key__swatch--reference" />AP Physics 1 reference sheet</span>
      <span><i className="revision-equation-key__swatch revision-equation-key__swatch--derived" />Key derived result</span>
      <span><i className="revision-equation-key__swatch revision-equation-key__swatch--extension" />Beyond AP Physics 1</span>
    </aside>}{sections.map((section, index) => {
      const children = renderBlocks(section.blocks, figureNumbers);
      if (!section.context) return <div className="revision-flow" key={index}>{children}</div>;
      return (
        <aside key={index} className="revision-callout" data-context={section.context}
          aria-label={section.context.replace(/-/g, ' ')}>
          {children}
        </aside>
      );
    })}</div>
  );
}
