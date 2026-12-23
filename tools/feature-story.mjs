// Standalone editorial layout for stories with a worked example or decision table.
export function renderFeatureStory(post, escape, canonical) {
  const { deck, emphasis, intro, sections, table, contact, related, sources } = post.articleContent;
  const share = encodeURIComponent(canonical);
  const split = post.title.length - emphasis.length;
  const links = list => list.map(({ url, label }) =>
    '<a href="' + escape(url) + '">' + escape(label) + '</a>').join('\n');
  const paragraph = (text, mark) => {
    const index = mark ? text.indexOf(mark) : -1;
    if (index === -1) return escape(text);
    return escape(text.slice(0, index)) + '<mark>' + escape(mark) + '</mark>' +
      escape(text.slice(index + mark.length));
  };
  const comparison = '<figure><figcaption>' + escape(table.caption) + '</figcaption>' +
    '<table><thead><tr>' + table.headers.map(cell => '<th scope="col">' + escape(cell) + '</th>').join('') +
    '</tr></thead><tbody>' + table.rows.map(([label, ...cells]) =>
      '<tr><th scope="row">' + escape(label) + '</th>' + cells.map(cell => '<td>' + escape(cell) + '</td>').join('') + '</tr>'
    ).join('\n') + '</tbody></table></figure>';
  const toc = sections.map(({ id, title }, i) =>
    '<a href="#' + escape(id) + '"><b>' + (i + 1) + '</b><span>' + escape(title) + '</span></a>').join('\n');
  const content = sections.map(({ id, title, paragraphs, highlight }) =>
    '<section id="' + escape(id) + '"><h2>' + escape(title) + '</h2>' +
    paragraphs.map((p, i) => '<p>' + paragraph(p, i === 0 && highlight) + '</p>').join('\n') +
    '</section>' + (id === table.after ? comparison : '')).join('\n');
  return [
    '<article class="hr-story" id="inicio-artigo">',
    '<div class="hr-progress" aria-hidden="true"></div>',
    '<div class="hr-hero">',
    '<img src="' + escape(post.image) + '" alt="' + escape(post.visualAlt) + '" width="1600" height="900" fetchpriority="high" decoding="async">',
    '<div class="hr-wrap"><div class="hr-title"><a href="/blog/">Blog</a> &nbsp; / &nbsp; ' + escape(post.category),
    '<h1>' + escape(post.title.slice(0, split)) + '<em>' + escape(emphasis) + '</em></h1>',
    '<p>' + escape(post.author) + ' &nbsp; · &nbsp; <time datetime="' + escape(post.publishAt) + '">' + escape(post.dateLine) + '</time> &nbsp; · &nbsp; ' + escape(post.minutes) + '</p>',
    '</div></div></div>',
    '<div class="hr-wrap hr-grid">',
    '<details class="hr-mobile"><summary>Neste artigo</summary><nav class="hr-index">' + toc + '</nav></details>',
    '<div class="hr-copy">',
    '<p class="hr-deck">' + escape(deck) + '</p><p>' + escape(intro) + '</p>', content,
    '<div class="hr-links"><h3>Fontes consultadas</h3>' + links(sources) + '<small>Fontes conferidas em ' + escape(post.dateLine) + '. Imagem de capa ilustrativa gerada por IA.</small></div>',
    '</div>',
    '<aside><nav class="hr-index" aria-label="Neste artigo"><h3>Neste artigo</h3>' + toc + '</nav>',
    '<div class="hr-contact"><h3>' + escape(contact.heading) + '</h3><p>' + escape(contact.text) + '</p><a href="' + escape(contact.path) + '">' + escape(contact.label) + ' →</a></div>',
    '<div class="hr-links"><h3>Leituras relacionadas</h3>' + links(related) + '</div>',
    '<div class="hr-links hr-share"><h3>Compartilhar artigo</h3>',
    '<a href="https://wa.me/?text=' + share + '" rel="noopener noreferrer" target="_blank">WhatsApp</a>',
    '<a href="https://www.linkedin.com/sharing/share-offsite/?url=' + share + '" rel="noopener noreferrer" target="_blank">LinkedIn</a>',
    '<button type="button" data-share data-share-url="' + escape(canonical) + '" aria-live="polite">Copiar link</button>',
    '</div></aside></div>',
    '<div class="hr-wrap hr-back"><a href="#inicio-artigo">↑ Voltar ao topo</a><a href="/blog/">Ver todos os artigos →</a></div>',
    '</article>'
  ].join('\n');
}
