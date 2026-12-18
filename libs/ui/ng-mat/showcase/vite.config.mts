import {fileURLToPath} from 'node:url';
import angular from '@analogjs/vite-plugin-angular';
import {defineConfig} from 'vite';
const here=(path:string) => fileURLToPath(new URL(path,import.meta.url));
export default defineConfig({root:here('.'),base:'./',plugins:[angular({tsconfig:here('./tsconfig.json')}),{name:'magic-showcase-keep-jit',enforce:'post',config:()=>({define:{ngJitMode:'true'}})}],resolve:{alias:{'@storybook/angular':here('./storybook-stub.ts'),'storybook/test':here('./storybook-stub.ts')}},server:{host:'0.0.0.0',port:4303,strictPort:true,fs:{allow:[here('../../../..')]}},build:{outDir:here('../../../../dist/showcase/ng-mat'),emptyOutDir:true,target:'es2022'}});
