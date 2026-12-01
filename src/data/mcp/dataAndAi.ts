import { expandSeeds } from './seedHelper';

export const DATA_AI_MCP_SEEDS = expandSeeds('Data & Cloud', [
  ['snowflake', 'Snowflake', 'mcp/snowflake', 'Run read-only analytical SQL queries and inspect warehouse schemas.'],
  ['bigquery', 'Google BigQuery', 'google/bigquery', 'Query petabyte datasets, scheduled jobs, and BI views.', 'gemini'],
  ['databricks', 'Databricks', 'mcp/databricks', 'Manage Lakehouse notebooks, Unity Catalog, and Spark SQL jobs.'],
  ['mongodb', 'MongoDB Atlas', 'mcp/mongodb', 'Inspect document collections, aggregation pipelines, and indexes.'],
  ['redis', 'Redis Cloud', 'mcp/redis', 'Inspect cache keys, stream lag, memory stats, and vector search.'],
  ['elasticsearch', 'Elasticsearch', 'mcp/elasticsearch', 'Query full-text indices, BM25 scores, and cluster health.'],
  ['clickhouse', 'ClickHouse', 'mcp/clickhouse', 'Run real-time OLAP event queries and inspect materialized views.'],
  ['duckdb', 'DuckDB', 'mcp/duckdb', 'Analyze local Parquet, CSV, and JSON datasets directly in-process.'],
  ['prisma', 'Prisma Studio', 'mcp/prisma', 'Inspect ORM schemas, migration history, and relational records.'],
  ['pinecone', 'Pinecone', 'mcp/pinecone', 'Query vector namespaces, upsert embeddings, and verify RAG recall.'],
  ['qdrant', 'Qdrant', 'mcp/qdrant', 'Manage Rust-powered vector collections, payload filters, and snapshots.'],
  ['weaviate', 'Weaviate', 'mcp/weaviate', 'Run hybrid BM25 + vector searches and inspect schema classes.'],
  ['chromadb', 'ChromaDB', 'mcp/chromadb', 'Inspect local embedding collections for Sentinel-RAG pipelines.'],
  ['langsmith', 'LangSmith', 'mcp/langsmith', 'Trace LLM runs, inspect latency regressions, and grade eval sets.'],
  ['arize-ax', 'Arize AX', 'mcp/arize-ax', 'Monitor model drift, trace spans, and prompt evaluation experiments.'],
  ['huggingface', 'Hugging Face Hub', 'mcp/huggingface', 'Search open-weight models, datasets, Spaces, and inference endpoints.'],
  ['wandb', 'Weights & Biases', 'mcp/wandb', 'Compare experiment runs, eval metrics, and artifact checkpoints.'],
  ['openrouter-mcp', 'OpenRouter Gateway', 'mcp/openrouter', 'Inspect multi-provider routing, model pricing, and usage credits.'],
]);
