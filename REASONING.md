# Reasoning & Design Decisions
This comprises of the reasons to all what decisions i made while making this.

Firstly, i've used OTel -> Vercel AI SDK, OpenAI, Mastra already emit OpenTelemetry.

## 1. The problem with different variable names
Different AI frameworks use different names to label their data(like ai.*, llm.*, or gen_ai.*)
To fix this, i made a normaliser script, which basically looks at the incoming data, figures out which framework it came from based on the names and then translates everything into one standard format. 

## 2. JSON OTLP vs protobuf 
For this integration demo,I used JSON OTLP over protobuf considering the ease to set it up, parse and debug locally. Though would loev to work around protobuf being it the better approach.

## 3. DB Choice

Have used `better-sqlite3₹ because of easy setup, more portable database that allows anyone to clone the repo, run `npm i` and instantly verify the telemetry flowing on their device.

though irl, SQLite does not scale more than ~100k events/day. 

## 8. Clustering approach
The current classifier uses a keyword-match. This was a deliberate choice:

- **Reproducibility**: A mock classifier guarantees the demo works without API keys. Anyone clones, runs, sees intent labels. No secrets, no rate limits, no flaky LLM calls.
- **Speed**: this is really fast, keyword matching runs in <1ms per event. An LLM-based classifier adds 200-500ms per call. For a background sweep of 100 unclassified events, that's the difference between 100ms and 50s + imoh the idea of intnetn classification was to test the integration, would barely take a few minutes to add llm based approach/any other method

For production, the plan is a hybrid approach:
1. **Fast path** - keyword rules handle obvious cases (refund, bug, complaint) with high confidence.
2. **LLM path** - ambiguous messages get sent to a lightweight model (GPT-4o-mini or Haiku) for classification. Only messages where keyword confidence < 0.7 trigger this.

## 9. What I'd do differently with a month instead of a weekend

- Switch from JSON OTLP to Protobuf OTLP in the collector. as of what i've read about this, protobuf is much more opitimsied approach than json otlp
- Hybrid keyword + LLM classifier as described above
- Embedding-based clustering. Store embeddings in the DB, run HDBSCAN to surface new intent groups.
- Replace SQLite to better alternatives
- Add more intergrations like LangChain, CrewAI etc which are v much used in the industry. additionally, better integration methods which are offered in agnost.
