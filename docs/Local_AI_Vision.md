# Local AI Vision

The optional Vision adapter talks to Ollama at `127.0.0.1`, `localhost`, or `::1` only. It checks the local model list, rejects remote/cloud hosts and redirects, caps image size, sends one explicitly selected image, and labels the result as machine-generated. It does not pull models or upload files to hosted services.

Example (first convert the synthetic SVG illustration to a temporary PNG):

```js
import sharp from 'sharp';
import { transcribeWithOllama } from '../src/vision/ollama.js';

await sharp('examples/synthetic/demo-record.svg').png().toFile('.local/demo-record.png');
const result = await transcribeWithOllama('.local/demo-record.png', {
  model: process.env.OLLAMA_MODEL,
  prompt: 'Transcribe visible text and mark uncertain words; do not infer missing details.'
});
console.log(result); // reviewRequired is always true
```

The Vision adapter accepts raster image formats supported by Sharp (JPEG, PNG, TIFF, WebP). SVG and PDF are not accepted as Vision inputs. Model availability, license, hardware fit, and output quality are the user's responsibility. Every output requires comparison with the source.
