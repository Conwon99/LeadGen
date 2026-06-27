const { ApifyClient } = require('apify-client');

const TERMINAL_FAILED = ['FAILED', 'ABORTED', 'TIMED-OUT'];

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

    const { items } = await client.dataset(run.defaultDatasetId).listItems({ limit: 1000 });

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'SUCCEEDED', items }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
