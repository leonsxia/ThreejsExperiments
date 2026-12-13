import { normalizePath, transformWithOxc } from 'vite';
import react from '@vitejs/plugin-react';

export default {
    root: 'src/',
    publicDir: '../public/',
    plugins:
    [
        // Minimalist plugin to reload the page on file change in ./public/
        {
            name: 'reload-on-static-change',
            configureServer(server)
            {
                server.watcher.on('all', (event, file) =>
                {
                    if(normalizePath(file).startsWith(server.config.publicDir))
                        server.ws.send({ type: 'full-reload' })
                })
            }
        },

        // React support
        react(),

        // .js file support as if it was JSX
        {
            name: 'load+transform-js-files-as-jsx',
            enforce: 'pre',
            async transform(code, id)
            {
                if (!id.match(/src\/.*\.js$/))
                    return null

                return transformWithOxc(code, id, {
                    lang: 'jsx',
                    jsx: { runtime: 'automatic' },
                });
            },
        },
    ],
    server:
    {
        open: true,
        host: true // Open to local network and display URL
    },
    build:
    {
        outDir: '../dist', // Output in the dist/ folder
        emptyOutDir: true, // Empty the folder first
        sourcemap: true // Add sourcemap
    },
}