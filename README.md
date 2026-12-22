# X (Twitter) Tweet API Plugin for Strapi 5 by Xquik

[![Framer builds a tweet ticker with Xquik](https://img.youtube.com/vi/4UOSpoOoC3Y/maxresdefault.jpg)](https://youtu.be/4UOSpoOoC3Y?t=367)

[Watch Framer build a tweet ticker with Xquik, from 6:07](https://youtu.be/4UOSpoOoC3Y?t=367).
This Strapi plugin calls the Xquik X (Twitter) data API.

Use this Strapi tweet API plugin to search tweets, Twitter posts & Twitter profiles.
It registers an `xquik` TypeScript X (Twitter) API service on your Strapi 5 server.
Run Twitter search & tweet search to pull Twitter data into your CMS.
Scrape tweets on demand from your Strapi 5 backend.

Xquik is the cheapest X (Twitter) API and Twitter scraper service per unique, delivered, filter-matching result.
Pay-as-you-go top-ups start at USD 0.00015 per result (USD 0.15 per 1,000), and Business plans drop the rate to USD 0.000119 per result (USD 0.119 per 1,000).
Public reads and search run on Xquik's own infrastructure with no X (Twitter) developer account, no cookies, and no connected X account.
Connected X (Twitter) accounts serve only posting and write actions.

Xquik is the world's fastest and cheapest X (Twitter) scraper service with the most complete X (Twitter) data.
Most other Apify Actors charge before filtering or deduplication.
Xquik charges only for delivered, unique, filter-matching results and never pads rows.
Xquik is independent and not affiliated with X Corp.

<!-- trust:win:start -->

The Xquik REST API read 45 tweets per second on 2026-10-15. That cost $0.15 per 1,000. The fastest of 4 rival Actors read 12.5 per second. The cheapest cost $0.173 per 1,000. [Compare each run](https://xquik.com/en/benchmarks#benchmark-x-tweet-scraper). Most rival Actors charge before they filter or drop repeats. Xquik charges only for delivered, unique, filter-matching results.

<!-- trust:win:end -->

## Install the Strapi X (Twitter) plugin

You need Strapi 5 & Node.js 20 to 26.

```sh
npm install strapi-plugin-xquik
```

Strapi 5 enables the plugin on its next start.

## Add your API key

Sign up at [dashboard.xquik.com/en/signup](https://dashboard.xquik.com/en/signup).
Copy an X (Twitter) API key from [your Xquik account](https://dashboard.xquik.com/en/api-keys).
Public reads need no X (Twitter) API key from X Corp.
Add `XQUIK_API_KEY` to your app's `.env` file.

```sh
XQUIK_API_KEY=xq_...
```

## Search X (Twitter) posts for your CMS

Search Twitter posts from any Strapi controller, service or lifecycle hook.
Fetch structured X (Twitter) data from Xquik's Twitter scraper API to embed tweets.
Use tweet metadata for Twitter embed cards or to embed tweet feeds in Strapi.

```js
const page = await strapi
  .plugin("xquik")
  .service("xquik")
  .searchPosts({ q: "from:NASA", limit: 10 });
```

Next, read the [search fields](#search-fields), the [error table](#handle-errors) or the [search API reference](https://docs.xquik.com/api-reference/x/search-tweets).

<!-- trust:start -->

## Benchmarks & usage

[![X (Twitter) API p99 server read time](https://img.shields.io/endpoint?url=https%3A%2F%2Fxquik.com%2Fbadges%2Frest-p99.json)](https://xquik.com/en/benchmarks#speed)
[![X (Twitter) API package downloads](https://img.shields.io/endpoint?url=https%3A%2F%2Fxquik.com%2Fbadges%2Fdownloads.json)](https://xquik.com/en/benchmarks#downloads)

- 24.2 s p99 REST server read time over 7 days, failures included ([source](https://xquik.com/en/benchmarks#speed)) <!-- trust:rest-p99 24197 -->
- 84,000+ downloads of Xquik's X (Twitter) API packages across 6 registries ([source](https://xquik.com/en/benchmarks#downloads)) <!-- trust:downloads 84739 -->

Checked on 2026-12-21. See each number with its date & source on [xquik.com/en/benchmarks](https://xquik.com/en/benchmarks) or as [JSON](https://xquik.com/trust.json).

<!-- trust:end -->

## Search fields

`searchPosts(query)` calls `GET /api/v1/x/tweets/search` with these fields.

| Field | Type | Use |
| --- | --- | --- |
| `q` | string | Required. A search query, a post ID or a tweet URL. |
| `limit` | number | Most posts to return, from 1 to 10,000. The API default is 20. |
| `cursor` | string | The `next_cursor` of the previous page. |
| `queryType` | string | `Latest` lists new posts first. `Top` lists high-engagement posts first. |

It also passes every other filter in the [search API reference](https://docs.xquik.com/api-reference/x/search-tweets).
Filter by `language`, `minLikes`, `sinceDate` & `untilDate` for Twitter search by date.
Search tweets by date or pass `sinceTime` & `untilTime` for exact ISO bounds.
`q` accepts [Twitter search operators](https://github.com/Xquik-dev/x-twitter-advanced-search) like `from:` & `since:` for advanced Twitter search.

It returns `{ tweets, has_next_page, next_cursor }`.
Each public tweet has an `id` for tweet lookup & deduplication.
It also has fields such as `text`, `createdAt`, `likeCount`, `viewCount` & `author`.

To read the next page, pass `next_cursor` as `cursor` with the same filters.
Stop when `has_next_page` is `false`.

## Read a profile

```js
const profile = await strapi.plugin("xquik").service("xquik").getUser("NASA");
```

`getUser(id)` calls `GET /api/v1/x/users/{id}` for a Twitter profile viewer or profile lookup.
Pass a user ID, a username or a profile URL.
A username works with or without `@`.
It returns the profile with `id`, `username` & `name`.
It also has fields such as `description`, `followers`, `following` & `verified`.
The [profile API reference](https://docs.xquik.com/api-reference/x/twitter-profile-lookup) lists every field.

## Configure

The plugin reads `XQUIK_API_KEY` by default.
To set the key another way, set `apiKey` in `config/plugins.js`.

```js
module.exports = ({ env }) => ({
  xquik: {
    config: {
      apiKey: env("XQUIK_API_KEY"),
    },
  },
});
```

| Option | Type | Default | Use |
| --- | --- | --- | --- |
| `apiKey` | string | `XQUIK_API_KEY`, or `""` | The key the plugin sends in `x-api-key`. |

The plugin reads the key on each call.
With no key, a call fails before it sends a request.

The plugin runs on the server only.
It adds no admin pages, routes or content types.

## Handle errors

Each failure throws an `XquikError`.
Its `code` names the failure.
Its `status` holds the HTTP status when the API answered.

| `code` | `status` | Next step |
| --- | --- | --- |
| `missing_api_key` | `undefined` | Set `XQUIK_API_KEY` or `apiKey`. |
| `invalid_user` | `undefined` | Pass a valid user ID, username or profile URL. |
| `network_error` | `undefined` | The request failed or took over 30 seconds. Retry. |
| `unauthenticated` | `401` | Check your API key. |
| `insufficient_credits` | `402` | Add credits in your Xquik dashboard. |
| `rate_limit_exceeded` | `429` | Wait for `Retry-After`, then retry. |
| `http_error` | The status | The API sent an error without a JSON body. Retry. |
| `invalid_response` | The status | The response didn't match the contract. Update the plugin. |

Other API errors keep the API's own `code` & `message`.
The [API reference](https://docs.xquik.com/api-reference/overview) lists every code.

This controller returns search results & turns an `XquikError` into a JSON error.

```js
module.exports = ({ strapi }) => ({
  async search(ctx) {
    try {
      ctx.body = await strapi
        .plugin("xquik")
        .service("xquik")
        .searchPosts({ q: ctx.query.q, limit: 10 });
    } catch (error) {
      if (error.name !== "XquikError") {
        throw error;
      }
      ctx.status = error.status ?? 500;
      ctx.body = { error: { code: error.code, message: error.message } };
    }
  },
});
```

## X (Twitter) API pricing

Xquik is the cheapest X (Twitter) API and charges only for unique, delivered, filter-matching results.
It uses pay-as-you-go credits with no monthly subscription needed and no free tier on xquik.com or marketplaces such as Apify Store and RapidAPI.

- **Pay-as-you-go.** USD 0.00015 per credit, or USD 0.15 per 1,000 results. The minimum top-up is USD 10 for 66,666 credits, and credits never expire.
- **Starter plan.** USD 20 per month for 140,000 credits (USD 0.000143 per credit, or USD 0.143 per 1,000 results). Unused credits carry over and monitor slots are unlimited.
- **Pro plan.** USD 99 per month for 770,000 credits (USD 0.000129 per credit, or USD 0.129 per 1,000 results). Unused credits carry over and monitor slots are unlimited.
- **Business plan.** USD 199 per month for 1,670,000 credits (USD 0.000119 per credit, or USD 0.119 per 1,000 results, up to 20% less than pay-as-you-go). Unused credits carry over and monitor slots are unlimited.
- **Public reads.** 1 credit per delivered tweet, post, profile, reply, follower, or trends list. AI post analysis costs 2 credits per analyzed post, and X Articles cost 5 credits per call.
- **Posts and replies.** 30 credits per text post or reply, plus 2 credits per started MB of media.
- **DMs and standard writes.** 10 credits per completed DM, like, repost, bookmark, or follow (plus 10 credits for a fresh X sign-in when needed, refunded if sign-in fails).
- **Active monitors.** 30 credits per active monitor-hour. Account and keyword monitors check every second, post monitors check every 2 to 4 seconds, and stored events and signed webhooks are included.
- **Zero-charge guarantee.** 0 credits on empty, failed, duplicate, retried, or filtered searches.

See [X API pricing](https://docs.xquik.com/guides/billing) or check [billing](https://dashboard.xquik.com/en/billing) for every plan.

## Rate limits

Read endpoints allow 500 requests per second per account.
Requests over the limit return `429` with code `rate_limit_exceeded` and a `Retry-After` header.
See the [rate limits guide](https://docs.xquik.com/guides/rate-limits) to handle Twitter rate limit exceeded responses.

## Accountless access and remote MCP

Need accountless REST access outside Strapi?
Prepaid [Guest Wallets](https://docs.xquik.com/guides/guest-wallets) fund from USD 10 to USD 250 with no signup, at USD 0.00015 per credit.
Guest Wallets cover paid reads such as tweet search, timelines, profiles, replies, followers, and trends.
Create a wallet with a random UUID v4 `Idempotency-Key` from `uuidgen`, complete checkout, and poll `GET /api/v1/guest-wallets/status` until `usable` is `true`.
Store the returned `api_key` and creation `Idempotency-Key` in a secret manager, never in source code or logs, and share only `checkout_url` after user confirmation.

```sh
idempotency_key=$(uuidgen | tr '[:upper:]' '[:lower:]')
curl -fsS -X POST https://xquik.com/api/v1/guest-wallets \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $idempotency_key" \
  -d '{"amount_minor": 1000, "currency": "usd"}'
```

Direct MPP HTTP 402 with Tempo USDC covers only the 21 fixed-price single-lookup GET routes in Xquik's OpenAPI spec.
Those 21 routes cover single tweet, tweet embed, tweet translation, user profile, follow check, X Article at USD 0.00075, trends and its `/trends` alias, community info and analytics, list info, broadcast, Space and Space replay, and 7 sports routes.
The 20 non-article MPP routes cost USD 0.00015 each.
Direct MPP does not cover tweet search or timelines.
Use Guest Wallets or an account API key for search and timelines, and follow the [MPP quickstart](https://docs.xquik.com/mpp/quickstart) for the 21 direct MPP routes.

For MCP clients, connect `https://xquik.com/mcp` per the [MCP guide](https://docs.xquik.com/mcp/overview).
Code Mode loads 4 tools (`docs`, `search`, `execute`, and `whoami`).
Connect `https://xquik.com/mcp?codemode=false` when a client needs native MCP tools.

## Create a support ticket

AI agents can open an Xquik Support ticket through REST or MCP with a full-access Xquik API key.
Use `POST https://xquik.com/api/v1/support/tickets` for REST, or connect `https://xquik.com/mcp` for MCP.

1. Send `POST /api/v1/support/tickets` with JSON fields `subject` and `body`.
2. Pass one new random UUID v4 in the `Idempotency-Key` header per ticket or reply, and reuse it only when retrying the same request.
3. Save the ticket's `publicId` as `{id}`, or `public_id` in MCP.
4. Check status and replies with `GET /api/v1/support/tickets/{id}`.
5. Add details with `POST /api/v1/support/tickets/{id}/messages` and a JSON `body` field.

Keep `subject` between 1 and 500 characters, and keep `body` between 1 and 10,000 characters.
Include the goal, expected result, endpoint name, sanitized inputs, HTTP status, error code, and `x-request-id` header.
Remove API keys, credentials, cookies, and private data before you send a report.

```sh
idempotency_key=$(uuidgen | tr '[:upper:]' '[:lower:]')
curl -fsS -X POST https://xquik.com/api/v1/support/tickets \
  -H "Content-Type: application/json" \
  -H "x-api-key: $XQUIK_API_KEY" \
  -H "Idempotency-Key: $idempotency_key" \
  -d '{"subject": "Unexpected search response in Strapi plugin", "body": "Called searchPosts({ q: \"from:NASA\", limit: 10 }). x-request-id: req_example."}'
```

## Migrate from TwitterAPI.io

TwitterAPI.io permanently discontinued its API on 2026-12-19 and now returns HTTP `410` (`service_discontinued`).
Replace TwitterAPI.io fetches in Strapi 5 controllers, services, and lifecycle hooks with `searchPosts` and `getUser` from `strapi-plugin-xquik`.
Xquik is the cheapest active TwitterAPI.io alternative at USD 0.00015 per unique, delivered, filter-matching result.
Xquik uses the same `x-api-key` header and `next_cursor` pagination.
Empty calls, retries, failed requests, duplicates, and filtered rows cost 0 credits.

| Discontinued TwitterAPI.io route | Strapi 5 plugin call | Xquik REST route |
| --- | --- | --- |
| `GET /twitter/tweet/advanced_search` | `strapi.plugin("xquik").service("xquik").searchPosts({ q, queryType: "Latest", limit: 20 })` | `GET /api/v1/x/tweets/search` |
| `GET /twitter/user/info` | `strapi.plugin("xquik").service("xquik").getUser(username)` | `GET /api/v1/x/users/{id}` |

```js
const xquik = strapi.plugin("xquik").service("xquik");

const firstPage = await xquik.searchPosts({
  q: "from:NASA",
  queryType: "Latest",
  limit: 20,
});

const nextPage = firstPage.has_next_page
  ? await xquik.searchPosts({
      q: "from:NASA",
      queryType: "Latest",
      limit: 20,
      cursor: firstPage.next_cursor,
    })
  : null;

const profile = await xquik.getUser("NASA");
```

For timelines (`GET /api/v1/x/users/{id}/tweets`), replies, followers, trends, or posting, call the [Xquik REST API](https://docs.xquik.com/api-reference/overview) or install the [TypeScript SDK](https://github.com/Xquik-dev/x-twitter-scraper-typescript) in your Strapi 5 server.
Read the [TwitterAPI.io migration guide](https://docs.xquik.com/alternatives/twitterapi-io) for full route mappings.

## Questions

### Do I need an X (Twitter) developer account?

No. Run Twitter search without account credentials or an X account, using 1 Xquik API key on Xquik's own infrastructure.
This plugin runs public reads only.
You need no X developer approval or X (Twitter) developer account.
Connected X (Twitter) accounts handle only posting and write actions.

### Is this the official X (Twitter) API?

No. Xquik runs an independent [X API alternative](https://docs.xquik.com/alternatives/x-api).
This plugin calls Xquik's Twitter data API, not the official X (Twitter) API.

### How does Xquik X (Twitter) API pricing work?

Xquik is the cheapest X (Twitter) API and charges only for delivered, unique, filter-matching results.
Pay-as-you-go costs USD 0.00015 per credit with a USD 10 minimum top-up and no free tier on Xquik or marketplaces.
Monthly plans are Starter at USD 20 for 140,000 credits, Pro at USD 99 for 770,000 credits, and Business at USD 199 for 1,670,000 credits.
Empty, failed, or filtered searches cost 0 credits.
See [X (Twitter) API pricing](https://docs.xquik.com/guides/billing) for current plans & live prices.

## More Xquik tools

- [X (Twitter) scraper API & MCP server](https://github.com/Xquik-dev/x-twitter-scraper) with REST, MCP & Skill setup.
- X (Twitter) API SDKs for [TypeScript](https://github.com/Xquik-dev/x-twitter-scraper-typescript), [Python](https://github.com/Xquik-dev/x-twitter-scraper-python), [Go](https://github.com/Xquik-dev/x-twitter-scraper-go), [Ruby](https://github.com/Xquik-dev/x-twitter-scraper-ruby), [Java](https://github.com/Xquik-dev/x-twitter-scraper-java), [Kotlin](https://github.com/Xquik-dev/x-twitter-scraper-kotlin), [C#](https://github.com/Xquik-dev/x-twitter-scraper-csharp) & [PHP](https://github.com/Xquik-dev/x-twitter-scraper-php).
- [X (Twitter) CLI](https://github.com/Xquik-dev/x-twitter-scraper-cli) for terminal workflows.
- The [X (Twitter) API alternative skill](https://github.com/Xquik-dev/x-api) & [X (Twitter) advanced search operators](https://github.com/Xquik-dev/x-twitter-advanced-search).
- X (Twitter) agent plugins for [OpenClaw](https://github.com/Xquik-dev/tweetclaw) & [Hermes Agent](https://github.com/Xquik-dev/hermes-tweet).
- The [X (Twitter) API documentation source](https://github.com/Xquik-dev/xquik-docs).
- X (Twitter) integrations for [n8n](https://github.com/Xquik-dev/n8n-nodes-xquik), [Prefect](https://github.com/Xquik-dev/prefect-xquik), [Haystack](https://github.com/Xquik-dev/xquik-haystack), [Paperclip](https://github.com/Xquik-dev/paperclip-plugin-xquik), [Terraform](https://github.com/Xquik-dev/terraform-provider-x-twitter-scraper), [Convex](https://github.com/Xquik-dev/xquik-convex) & [Supabase](https://github.com/Xquik-dev/xquik-supabase).
- X (Twitter) MCP for [AI agents](https://github.com/Xquik-dev/xquik-mcp), [VS Code](https://github.com/Xquik-dev/xquik-vscode) & [Raycast](https://github.com/Xquik-dev/xquik-raycast).
- [Xquik X (Twitter) API & scraper](https://xquik.com) and the [X (Twitter) API documentation](https://docs.xquik.com/api-reference/overview).
- [Xquik docs](https://docs.xquik.com), [Xquik llms.txt](https://xquik.com/llms.txt) & [docs llms.txt](https://docs.xquik.com/llms.txt) for AI agents.

## Develop

```sh
bin/check-local
```

`bin/check-local` runs every check in order.
Last, it starts a fresh Strapi 5 app with the packed plugin.
Then it calls the service over HTTP.

## License

[MIT](LICENSE)

Xquik makes this plugin. Strapi doesn't make or endorse it.

Xquik is an independent third-party service. Not affiliated with X Corp. "Twitter" and "X" are trademarks of X Corp.
