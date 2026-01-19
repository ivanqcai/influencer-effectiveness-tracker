import { Client } from '@notionhq/client';
import { Influencer } from '@/types';

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

const databaseId = process.env.NOTION_DATABASE_ID!;

export interface NotionInfluencer {
  id: string;
  name: string;
  platform: string;
  handle: string;
  utmSource?: string;
  notes?: string;
}

export async function getInfluencersFromNotion(): Promise<NotionInfluencer[]> {
  try {
    const response = await notion.databases.query({
      database_id: databaseId,
    });

    const influencers: NotionInfluencer[] = [];

    for (const page of response.results) {
      if ('properties' in page) {
        const properties = page.properties;

        // Extract properties - adjust these field names based on your Notion database structure
        const name = properties.Name?.type === 'title'
          ? properties.Name.title[0]?.plain_text || ''
          : '';

        const platform = properties.Platform?.type === 'select'
          ? properties.Platform.select?.name || ''
          : '';

        const handle = properties.Handle?.type === 'rich_text'
          ? properties.Handle.rich_text[0]?.plain_text || ''
          : '';

        const utmSource = properties['UTM Source']?.type === 'rich_text'
          ? properties['UTM Source'].rich_text[0]?.plain_text || ''
          : undefined;

        const notes = properties.Notes?.type === 'rich_text'
          ? properties.Notes.rich_text[0]?.plain_text || ''
          : undefined;

        if (name && platform && handle) {
          influencers.push({
            id: page.id,
            name,
            platform: platform.toLowerCase(),
            handle,
            utmSource,
            notes,
          });
        }
      }
    }

    return influencers;
  } catch (error) {
    console.error('Error fetching influencers from Notion:', error);
    throw error;
  }
}

export async function syncInfluencersToSupabase(
  influencers: NotionInfluencer[]
): Promise<void> {
  // This will be implemented in the sync service
  console.log('Syncing influencers to Supabase:', influencers.length);
}
