# pipeline-flow

An editable, simulated CI/CD pipeline builder built with [React Flow](https://reactflow.dev/) (`@xyflow/react`).

## Demo

https://pankajboruah.github.io/pipeline-flow/

## Features

- Drag stage types (Trigger, Build, Test, Approval, Deploy, Parallel, Conditional) from the palette onto the canvas and connect them into a pipeline
- Click a stage to edit its label, simulated outcome, or condition in the side inspector
- Hit **Run** to watch a simulated execution animate through the graph: parallel branches run concurrently, join nodes wait for all parents, conditional nodes only follow their active branch, and failures skip downstream stages
- Approval stages pause the run until you click Approve or Reject
- Right-click a connection to delete it
- Delete a stage from its inspector panel, or drag it onto the trash icon in the bottom-right corner; you'll be asked to confirm if it has connections
- Load one of three example pipelines (linear, fan-out tests, conditional deploy), or start from a blank canvas
- Your edited pipeline autosaves to `localStorage` and is restored on refresh

## Development

```bash
npm install
npm run dev        # start the dev server
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm run build      # production build (dist/)
npm run preview    # preview the production build
```
