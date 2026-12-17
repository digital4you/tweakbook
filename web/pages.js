export const origin = 'https://tweakbook.dev';
export const logo = `<svg width="31" height="32" viewBox="0 0 31 32" fill="none" aria-hidden="true"><path d="M1 7 9 3v23l-8 4z" fill="#d2c5ff"/><path d="M11 7 19 3v23l-8 4z" fill="#aa8dff"/><path d="m20.5 6 7.3-3 3 22-7.5 4z" fill="#8161ed"/></svg>`;
export const credit =
  '<a class="credit" href="https://digital4you.ch/" target="_blank" rel="noopener">digital4you.ch</a>';
export const areaPath = (key) => '/disciplines/' + key + '/';
export const conceptPath = (id) => '/concepts/' + id + '/';

// The initial HTML and subsequent browser navigation describe the same page.
export function page({ disciplines, concepts }, area, item) {
  const name = disciplines[area]?.[0];
  const path = item ? conceptPath(item.id) : name ? areaPath(area) : '/';
  const url = origin + path;
  const title = item
    ? item.title + ' | ' + name + ' | Tweakbook'
    : name
      ? name + ' concepts and prompts | Tweakbook'
      : 'Tweakbook | Interactive design, animation and coding prompts';
  const description = item
    ? item.definition + ' Try the interactive example and copy a custom prompt.'
    : name
      ? 'Explore ' +
        name +
        ' with interactive examples. Adjust settings, learn how each concept works and copy a prompt for your project.'
      : 'Explore ' +
        concepts.length +
        ' interactive concepts in design, animation, UX, programming and more. Tweak live examples and copy prompts with your settings.';
  const structured = {
    '@context': 'https://schema.org',
    '@type': item ? 'DefinedTerm' : name ? 'DefinedTermSet' : 'WebSite',
    name: item?.title || name || 'Tweakbook',
    url,
    description: item?.definition || description,
    alternateName: item?.aliases,
    inDefinedTermSet: item ? origin + areaPath(area) : undefined,
  };
  return { path, url, title, description, structured };
}
