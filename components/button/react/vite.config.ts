import { defineConfig } from 'vite';
import { componentBuild } from '../../../scripts/packages/component-build.mjs';

export default defineConfig(componentBuild(import.meta.dirname));
