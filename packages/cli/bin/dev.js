#!/usr/bin/env node

// Dev entry point — runs commands from TypeScript source
import {execute} from '@oclif/core';
await execute({development: true, dir: import.meta.url});
