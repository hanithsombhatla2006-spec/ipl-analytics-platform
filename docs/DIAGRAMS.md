# Core Flow Diagrams

## Request Lifecycle Flowchart
```mermaid
flowchart LR
    A[User Action] -->|Router| B[Component Mounts]
    B -->|useEffect| C[api.ts Wrapper]
    C -->|Fetch API| D[Flask Routes]
    D -->|Method Invocation| E[analytics.py]
    E -->|ORM Query| F[SQLite Database]
    F -->|Return Data| E
    E -->|JSONify| D
    D -->|HTTP 200| C
    C -->|Update State| B
    B -->|Render UI| G[Browser View]
```
