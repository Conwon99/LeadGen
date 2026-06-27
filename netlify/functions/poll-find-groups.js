const { ApifyClient } = require('apify-client');

const TERMINAL_FAILED = ['FAILED', 'ABORTED', 'TIMED-OUT'];

const ALL_CITIES = [
  'Glasgow', 'Edinburgh', 'Aberdeen', 'Dundee', 'Inverness',
  'Perth', 'Stirling', 'Paisley', 'East Kilbride', 'Livingston',
  'Hamilton', 'Kirkcaldy', 'Ayr', 'Falkirk', 'Motherwell',
  'Dunfermline', 'Cumbernauld', 'Greenock', 'Kilmarnock', 'Coatbridge',
  'Glenrothes', 'Dumfries', 'Bathgate', 'Airdrie', 'Irvine',
];

function cityFromQuery(query) {
  const lower = (query || '').toLowerCase();
  return ALL_CITIES.find((city) => lower.includes(city.toLowerCase())) || null;
}

function parseGroups(items) {
  const cityBuckets = {};

  for (const item of items) {
    const url = item.url || item.pageUrl || item.groupUrl || '';
    if (!url.includes('facebook.com/groups/')) continue;

    const name = item.title || item.name || item.groupName || url;
    const city = cityFromQuery(item.searchQuery || item.query || '');
    if (!city) continue;

    if (!cityBuckets[city]) cityBuckets[city] = [];
    if (cityBuckets[city].length < 3) {
      cityBuckets[city].push({ city, name, url });
    }
  }

  return Object.values(cityBuckets).flat();
}

exports.handler = async (event) => {
  const { runId } = event.queryStringParameters || {};

  if (!runId) {
    return { statusCode: 400, body: JSON.stringify({ error: 'runId is required' }) };
  }

  if (!process.env.APIFY_API_TOKEN) {
    return { statusCode: 500, body: JSON.stringify({ error: 'APIFY_API_TOKEN not configured' }) };
  }

  const client = new ApifyClient({ token: process.env.APIFY_API_TOKEN });

  try {
    const run = await client.run(runId).get();

    if (!run) {
      return { statusCode: 404, body: JSON.stringify({ error: 'Run not found' }) };
    }

    if (TERMINAL_FAILED.includes(run.status)) {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: run.status, error: `Actor run ${run.status.toLowerCase()}` }),
      };
    }

    if (run.status !== 'SUCCEEDED') {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: run.status }),
      };
    }

    const { items } = await client.dataset(run.defaultDatasetId).listItems({ limit: 500 });
    const groups = parseGroups(items);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'SUCCEEDED', groups }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
