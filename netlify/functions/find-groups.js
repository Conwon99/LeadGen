const { ApifyClient } = require('apify-client');

const REGIONS = {
  Scotland: [
    'Glasgow', 'Edinburgh', 'Aberdeen', 'Dundee', 'Inverness',
    'Perth', 'Stirling', 'Paisley', 'East Kilbride', 'Livingston',
    'Hamilton', 'Kirkcaldy', 'Ayr', 'Falkirk', 'Motherwell',
    'Dunfermline', 'Cumbernauld', 'Greenock', 'Kilmarnock', 'Coatbridge',
    'Glenrothes', 'Dumfries', 'Bathgate', 'Airdrie', 'Irvine',
  ],
};

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  let region;
  try {
    ({ region } = JSON.parse(event.body));
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON body' }) };
  }

  const cities = REGIONS[region];
  if (!cities) {
    return { statusCode: 400, body: JSON.stringify({ error: `Unknown region: ${region}` }) };
  }

  if (!process.env.APIFY_API_TOKEN) {
    return { statusCode: 500, body: JSON.stringify({ error: 'APIFY_API_TOKEN not configured' }) };
  }

  const client = new ApifyClient({ token: process.env.APIFY_API_TOKEN });

  const searchQueries = cities.map((city) => `local business ${city} Scotland`);

  try {
    const run = await client.actor('apify/facebook-search-scraper').start({
      searchQueries,
      searchType: 'GROUPS',
      maxResultsPerQuery: 3,
    });

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ runId: run.id }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
