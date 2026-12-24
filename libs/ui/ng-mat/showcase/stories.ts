import { reflectComponentType, type Type } from '@angular/core';
import * as library from '../src';
export interface ShowcaseStory { id: string; name: string; template: string; snippet: string; props: Record<string,unknown>; imports: unknown[]; }
export interface ShowcaseEntry { id: string; name: string; selector: string; group: string; stories: ShowcaseStory[]; }
interface StoryLike { args?: Record<string,unknown>; render?: (args: Record<string,unknown>, ctx: unknown) => { props?: Record<string,unknown>; template?: string }; decorators?: unknown[]; }
interface MetaLike extends StoryLike { title?: string; component?: Type<unknown>; }
interface StoryModule extends Record<string,unknown> { default: MetaLike; }
const groups: Record<string,string> = {atoms:'Atoms',molecules:'Molecules',organisms:'Organisms',templates:'Templates'};
const declarations = Object.values(library).filter(v => typeof v === 'function' && ('ɵcmp' in v || 'ɵdir' in v));
export const LIBRARY_COMPONENT_COUNT = Object.values(library).filter(v => typeof v === 'function' && 'ɵcmp' in v).length;
const importsFrom = (ds: unknown[] = []) => ds.flatMap(d => (d as {showcaseModuleMetadata?: {imports?: unknown[]}}).showcaseModuleMetadata?.imports ?? []);
const modules = import.meta.glob<StoryModule>('../src/lib/**/*.stories.ts', {eager:true});
export const SHOWCASE_ENTRIES: ShowcaseEntry[] = Object.entries(modules).flatMap(([path,mod]) => {
  const meta = mod.default; const component = meta.component;
  const group = groups[path.split('/lib/')[1]?.split('/')[0] ?? ''];
  if (!component || !group) return [];
  const mirror = reflectComponentType(component); if (!mirror) return [];
  // Class names are minified by production builds; use stable story titles.
  const name = `Magic${(meta.title ?? path).split('/').pop()?.replace(/\s+/g,'') ?? ''}`;
  const stories: ShowcaseStory[] = [];
  for (const [key,value] of Object.entries(mod)) {
    if (key === 'default' || typeof value !== 'object' || !value) continue;
    const story = value as StoryLike; const args: Record<string,unknown> = {...meta.args,...story.args};
    const render = story.render ?? meta.render;
    // Trigger-driven overlays start closed instead of stacking over the gallery.
    if (render && args['open'] === true) args['open'] = false;
    for (const k of ['defaultLauncherOpen','quizPromptOpen']) if (args[k] === true) args[k] = false;
    const bindings = mirror.inputs.filter(i => args[i.propName] !== undefined).map(i => `[${i.templateName}]="${i.propName}"`);
    bindings.push(...mirror.outputs.filter(o => typeof args[o.propName] === 'function').map(o => `(${o.templateName})="${o.propName}($event)"`));
    const result = render?.(args,{args,globals:{}});
    const template = result?.template ?? `<${mirror.selector} ${bindings.join(' ')}></${mirror.selector}>`;
    const props = result ? {...result.props} : {...args};
    stories.push({id:`${name}-${key}`,name:key.replace(/([a-z])([A-Z])/g,'$1 $2'),template,snippet:template.trim(),props,imports:[...new Set([component,...declarations,...importsFrom(meta.decorators),...importsFrom(story.decorators)])]});
  }
  return [{id:name,name,selector:mirror.selector,group,stories}];
}).sort((a,b) => ['Atoms','Molecules','Organisms','Templates'].indexOf(a.group)-['Atoms','Molecules','Organisms','Templates'].indexOf(b.group) || a.name.localeCompare(b.name));
