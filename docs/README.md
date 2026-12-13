# Documentation

Onto2D is in development, before its first project release. These documents
describe current contracts, evidence and planned work.

## Choose a starting point

| Need | Guide |
|---|---|
| Make a first contribution or ask for help | [Contributing](../CONTRIBUTING.md) |
| Review PRs, grant access or maintain GitHub settings | [Maintainers](MAINTAINERS.md) |
| Install, run, test or review | [Development](DEVELOPMENT.md) |
| Find current priorities and remaining work | [Roadmap](ROADMAP.md) |
| Find the owning package or directory | [Project structure](PROJECT_STRUCTURE.md) |
| Understand deterministic kernel semantics | [Kernel](architecture/KERNEL.md) |
| Understand identity and bounded graph generation | [Identity](architecture/IDENTITY.md) |
| Understand numeric policies and expressions | [Numerics](architecture/NUMERICS.md) |
| Understand filtering, admission, closure and pruning | [Execution](architecture/EXECUTION.md) |
| Understand verified artifacts and null-model evidence | [Evidence](architecture/EVIDENCE.md) |
| Review source evidence and classification | [Source policy](architecture/SOURCE_POLICY.md) |
| Integrate Model Packs, engine, loaders, cache or Studio | [Engine](architecture/ENGINE.md) |
| Import and map RDF with the closed SHACL profile | [RDF](architecture/RDF.md) |
| Understand the foundational paper and its limits | [Foundations](architecture/FOUNDATIONS.md) |
| Understand arisings, causes and the map of what is known | [Arising model](architecture/ARISING_MODEL.md), [graph data](../references/canonical/README.md), [bridges](../references/canonical/BRIDGES.md) |
| Browse the map in Model Studio | [Model Studio](../apps/model-studio/README.md) |
| Follow the Level-0 model and its studies | [Level-0 case](../cases/level-0-oscillator/README.md), [Drops](../apps/drops/README.md) |
| Follow the Level-1 lattice study of confinement | [Level-1 confinement case](../cases/level-1-confinement/README.md) |
| Explore the history model and examples | [History](history/README.md), [portfolio](history/PORTFOLIO.md) |
| Understand the History Matters benchmark | [Benchmark](history/BENCHMARK.md) |
| Explore the Structural Geometry page and reproduce its data | [Lab guide](../apps/structural-geometry-lab/README.md) |
| Work on Structural Geometry | [Structural Geometry](structural-geometry/README.md) |
| Review the unimplemented Model Pack format proposal | [Model Pack v2](model-pack-v2/README.md) |
| Review the supplied Formal Core proposal and current graph boundary | [Original proposal](ONTO2D_FORMAL_CORE.md), [source readiness](../references/canonical/SOURCE_READINESS.md) |
| Review the optical source reconstruction and its evidence limits | [Material optics](../references/canonical/OPTICAL_REVIEW.md), [complete ledger](../references/canonical/optical-review.json) |
| Review visual relay, cortical organization and feedback | [Visual pathways](../references/canonical/VISUAL_REVIEW.md), [complete ledger](../references/canonical/visual-review.json) |
| Review retinal, routing and neural sources | [Retinal](../references/canonical/RETINAL_REVIEW.md), [routing](../references/canonical/ROUTING_REVIEW.md), [neural](../references/canonical/NEURAL_REVIEW.md), [next neural topics](../references/canonical/NEURAL_NEXT_REVIEW.md) |

## Documentation ownership

Each subject has one authoritative guide. Package READMEs explain local API
entrypoints; case READMEs own source provenance, reproduction and interpretation;
app READMEs own operation of the interface. They link to shared contracts rather
than duplicate them. The roadmap owns priorities and status, not API definitions.

A frozen experiment protocol beside its source lock is a scientific input.
Preserve its bytes when a checksum binds it, even when a later study asks a new
question. Publish the new study with its own protocol. Keep actual negative
results, source limitations, attribution and reproducibility instructions.

Update the relevant guide for a contract change. Create a new document only for
a distinct owner or a separately frozen experimental input; do not add a new
ADR, review report, revision analysis or implementation-stage diary.
