import { defineConfig } from 'vite';

export default defineConfig({
    // If you are deploying to username.github.io/stk-web/
    // set base to '/stk-web/'
    base: './',
    build: {
        outDir: 'dist',
    }
});
