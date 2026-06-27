const { ApifyClient } = require('apify-client');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  let groupUrl;
  try {
    ({ groupUrl } = JSON.parse(event.body));
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON body' }) };
  }

  if (!groupUrl) {
    return { statusCode: 400, body: JSON.stringify({ error: 'groupUrl is required' }) };
  }

  if (!process.env.APIFY_API_TOKEN) {
    return { statusCode: 500, body: JSON.stringify({ error: 'APIFY_API_TOKEN not configured' }) };
  }

  const client = new ApifyClient({ token: process.env.APIFY_API_TOKEN });

  try {
    const run = await client.actor('apify/facebook-groups-scraper').start({
      startUrls: [{ url: groupUrl }],
      maxPosts: 1000,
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
