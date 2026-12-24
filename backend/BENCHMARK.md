# StudyFlow AI - Redis Benchmark Results

## Test Environment

- Backend: Express + TypeScript
- Database: PostgreSQL
- Cache: Redis
- Benchmark tool: Autocannon
- Concurrent connections: 10
- Dataset: 4 documents, 93 topics, 4 notes

## Redis Cache Performance

| Endpoint | Average Latency | Throughput |
|---|---:|---:|
| GET /documents | 1.99 ms | 4,124 req/s |
| GET /documents/:id | 2.19 ms | 3,706 req/s |
| GET /documents/:id/content | 4.68 ms | 1,936 req/s |
| GET /documents/:id/topics | 3.51 ms | 2,488 req/s |
| GET /topics/:id/notes | 2.47 ms | 3,425 req/s |

## PostgreSQL-Only Baseline

| Endpoint | Average Latency | Throughput |
|---|---:|---:|
| GET /documents | 287.67 ms | 34.58 req/s |

## Documents Endpoint Comparison

- Redis average latency: 1.99 ms
- PostgreSQL-only average latency: 287.67 ms
- Latency reduction: 99.31%
- Throughput improvement: approximately 119.3x

## Redis Cache Hit Rate

| Metric | Result |
|---|---:|
| Cache hits | 23,119 |
| Cache misses | 10 |
| Observed cache hit rate | 99.96% |

Note: Calculated from logged cache events during a
10-second benchmark with 10 concurrent connections.

## Database Load Reduction

- Cache hits: 23,119
- Database fallbacks: 10
- Estimated database reads avoided: 23,119

## Notes

- Results are from local development benchmarks.
- Tests used a small dataset.
- Redis results are primarily cache-hit measurements.
- These results should not be interpreted as production-scale performance.

