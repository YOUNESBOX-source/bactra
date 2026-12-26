export interface ExternalOrganismResult {
  title: string;
  description: string;
  extract: string;
  url: string;
  thumbnail?: string;
}

/**
 * Live lookup fallback using the free Wikipedia REST API for rare bacteria
 * not yet in Bactra's 30-pathogen susceptibility matrix.
 */
export async function lookupRareOrganism(query: string): Promise<ExternalOrganismResult> {
  const cleaned = query.trim();
  if (!cleaned) {
    throw new Error('Enter a bacterial species name (e.g. Vibrio cholerae, Yersinia pestis).');
  }

  const encoded = encodeURIComponent(cleaned.replace(/\s+/g, '_'));
  const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encoded}`);

  if (!res.ok) {
    // Fallback to OpenSearch to resolve partial or misspelled names
    const searchRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(cleaned)}&limit=1&format=json&origin=*`
    );
    if (!searchRes.ok) {
      throw new Error(`Could not find "${cleaned}" online.`);
    }
    const searchJson = (await searchRes.json()) as [string, string[]];
    const bestTitle = searchJson[1]?.[0];
    if (!bestTitle) {
      throw new Error(`No organism entry found for "${cleaned}". Try a full genus + species name.`);
    }
    const retry = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(bestTitle.replace(/\s+/g, '_'))}`
    );
    if (!retry.ok) {
      throw new Error(`No summary available for "${bestTitle}".`);
    }
    const data = (await retry.json()) as {
      title: string;
      description?: string;
      extract?: string;
      content_urls?: { desktop?: { page?: string } };
      thumbnail?: { source?: string };
    };
    return {
      title: data.title,
      description: data.description || 'Microbiology organism reference',
      extract: data.extract || 'No summary text returned.',
      url: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(data.title)}`,
      thumbnail: data.thumbnail?.source,
    };
  }

  const data = (await res.json()) as {
    title: string;
    description?: string;
    extract?: string;
    content_urls?: { desktop?: { page?: string } };
    thumbnail?: { source?: string };
  };

  return {
    title: data.title,
    description: data.description || 'Microbiology organism reference',
    extract: data.extract || 'No summary text returned.',
    url: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(data.title)}`,
    thumbnail: data.thumbnail?.source,
  };
}
