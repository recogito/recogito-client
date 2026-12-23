# Recogito Client

Work in progress.

- Run `npm install` to download dependencies
- Run `npm start` to run in development mode
- Default `astro.config.js` includes Netlify adapter
- Alternative `astro.config.node.mjs` uses the node adapter instead

Standard deployment via `npm run build` will build for Netlify.

To build and run as a standalone service, using Node:

- Run `npm install`
- Run `npm run build-node`
- Start the service using `node ./dist/server/entry.mjs`

## Project import/export

Import and export jobs run on the Supabase server, in the `process-job` Edge Function from [recogito-server](https://github.com/recogito/recogito-server).

To import projects that contain images, the function needs its own copies of the `IIIF_URL`, `IIIF_KEY` and `IIIF_PROJECT_ID` values from this repo's `.env`. Set them as [Edge Function secrets in Supabase](https://supabase.com/docs/guides/functions/secrets).

## NER plugin

Usage of the NER plugin requires a [Trigger.dev](https://trigger.dev/) project. For more information on setting it up, see the [README for the plugin](https://github.com/recogito/plugin-ner).

Once complete and deployed, you must set the NER Trigger project's secret key as the `TRIGGER_NER_SECRET_KEY` environment variable. This will be used by injected plugin routes. If you self-host Trigger.dev, also set `TRIGGER_SERVER_URL`.
