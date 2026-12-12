import {defineConfig} from 'vite';

// 库构建：CJS/ESM 源码打成 ESM + CJS 双格式，供不同消费方使用。
// @constraint 源码内所有 webpack loader 已改为 Vite 原生写法或 JS 字符串镜像，
// 不再需要 webpack-loader-compat 翻译层。
export default defineConfig({
    build: {
        lib: {
            entry: 'src/index.js',
            formats: ['es', 'cjs'],
            fileName: (format) => 'render.' + (format === 'es' ? 'mjs' : 'cjs')
        },
        rollupOptions: {
            external: ["@sailfish/storage","@sailfish/svg","@turbowarp/ancient-hull.js","@turbowarp/nanolog","grapheme-breaker","linebreak","twgl.js"]
        }
    }
});
