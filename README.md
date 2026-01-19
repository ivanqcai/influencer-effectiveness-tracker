# Influencer Effectiveness Tracker

A comprehensive dashboard to track and analyze the effectiveness of influencers across different business locations using data from Google Analytics, Notion, and Supabase.

## Features

- **Multi-Source Data Integration**: Pulls data from Google Analytics, Notion, and Supabase
- **Influencer Performance Tracking**: Monitor sessions, users, revenue, and conversion rates per influencer
- **Location-Based Analytics**: See how influencers perform across different business locations
- **Real-Time Dashboard**: Beautiful, responsive dashboard with charts and metrics
- **Automated Data Sync**: Sync data from all sources with a single click
- **UTM Tracking**: Track influencer traffic using UTM parameters

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Charts**: Recharts
- **APIs**:
  - Google Analytics Data API (GA4)
  - Notion API
  - Supabase (PostgreSQL database)
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Google Analytics 4 property
- Notion account with API access

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd influencer-effectiveness-tracker
```

2. Install dependencies:
```bash
npm install
```

3. Set up your environment variables:
```bash
cp .env.example .env.local
```

4. Configure your `.env.local` file with your API credentials (see Configuration section below)

5. Set up your Supabase database:
   - Go to your Supabase project
   - Navigate to the SQL Editor
   - Run the SQL script from `lib/supabase/schema.sql`

6. Run the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000) in your browser

## Configuration

### Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your keys
3. Run the database schema from `lib/supabase/schema.sql` in the SQL Editor
4. Add your credentials to `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### Google Analytics Setup

1. Create a service account in [Google Cloud Console](https://console.cloud.google.com)
2. Enable the Google Analytics Data API
3. Download the service account JSON key file
4. Add the service account email to your GA4 property with Viewer permissions
5. Add credentials to `.env.local`:
```env
GOOGLE_CLIENT_EMAIL=your_service_account_email
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_ANALYTICS_PROPERTY_ID=your_ga4_property_id
```

### Notion Setup

1. Create an integration at [notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Create a database in Notion with the following properties:
   - **Name** (Title)
   - **Platform** (Select: instagram, youtube, tiktok, twitter, other)
   - **Handle** (Text)
   - **UTM Source** (Text)
   - **Notes** (Text, optional)
3. Share your database with the integration
4. Add credentials to `.env.local`:
```env
NOTION_API_KEY=your_notion_api_key
NOTION_DATABASE_ID=your_notion_database_id
```

## Usage

### Setting Up Influencers

1. Add influencers to your Notion database with their platform, handle, and UTM source
2. For each influencer, use a unique UTM source parameter in their tracking links (e.g., `utm_source=influencer_name`)

### Syncing Data

1. Click the "Sync Data" button in the dashboard header
2. The system will:
   - Pull influencer data from Notion
   - Fetch traffic data from Google Analytics
   - Match data to locations based on city
   - Store everything in Supabase

### Viewing Analytics

The dashboard displays:
- **Overview Cards**: Total influencers, sessions, revenue, and conversion rate
- **Traffic Chart**: Time-series visualization of sessions, users, and revenue
- **Influencer Table**: Detailed metrics for each influencer

## Project Structure

```
influencer-effectiveness-tracker/
├── app/
│   ├── api/
│   │   ├── dashboard/route.ts    # Dashboard data API
│   │   ├── influencers/route.ts  # Influencers API
│   │   └── sync/route.ts         # Data sync API
│   └── page.tsx                   # Main dashboard page
├── components/
│   ├── dashboard/
│   │   ├── overview-cards.tsx    # Metric cards
│   │   └── influencer-table.tsx  # Performance table
│   └── charts/
│       ├── traffic-chart.tsx     # Line chart
│       └── location-chart.tsx    # Bar chart
├── lib/
│   ├── analytics/
│   │   └── google-analytics.ts   # GA4 API client
│   ├── notion/
│   │   └── client.ts             # Notion API client
│   ├── supabase/
│   │   ├── client.ts             # Supabase clients
│   │   └── schema.sql            # Database schema
│   └── services/
│       └── data-sync.ts          # Data sync logic
└── types/
    └── index.ts                   # TypeScript types

```

## Database Schema

### Tables

- **influencers**: Stores influencer information
- **locations**: Business locations
- **traffic_data**: Analytics data per influencer per location

## API Endpoints

- `GET /api/dashboard`: Fetch dashboard data with metrics
- `GET /api/influencers`: List all influencers
- `POST /api/sync`: Sync data from all sources

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import your repository in [Vercel](https://vercel.com)
3. Add your environment variables in the Vercel dashboard
4. Deploy

The app will automatically deploy on every push to your main branch.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
