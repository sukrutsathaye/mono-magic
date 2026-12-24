import {Component,computed,signal} from '@angular/core';
import {MatIcon} from '@angular/material/icon';
import {MagicButtonComponent} from '../src';
import {SHOWCASE_ENTRIES,LIBRARY_COMPONENT_COUNT} from './stories';
import {StoryStageComponent} from './story-stage.component';
@Component({selector:'magic-showcase-root',imports:[MatIcon,MagicButtonComponent,StoryStageComponent],templateUrl:'./app.component.html',host:{'(window:hashchange)':'sync()'}})
export class ShowcaseAppComponent {
 protected readonly pages=['overview','colors','typography','icons','components'];
 protected readonly themes=[{'id': 'azure-blue', 'name': 'Azure'}, {'id': 'light-theme', 'name': 'Iris'}, {'id': 'dark-theme', 'name': 'Terminal'}, {'id': 'rose-red', 'name': 'Rosewood'}, {'id': 'cyan-orange', 'name': 'Deep Sea'}, {'id': 'orange-red', 'name': 'Terracotta'}, {'id': 'magenta-violet', 'name': 'Nebula'}, {'id': 'emerald-forest', 'name': 'Emerald Forest'}, {'id': 'midnight-violet', 'name': 'Midnight Violet'}, {'id': 'nordic-slate', 'name': 'Nordic Slate'}, {'id': 'amber-copper', 'name': 'Amber Copper'}];
 protected readonly entries=SHOWCASE_ENTRIES;
 protected readonly count=LIBRARY_COMPONENT_COUNT;
 protected readonly stories=SHOWCASE_ENTRIES.reduce((n,e)=>n+e.stories.length,0);
 protected readonly page=signal('overview');
 protected readonly theme=signal('azure-blue');
 protected readonly query=signal('');
 protected readonly iconQuery=signal('');
 protected readonly selectedId=signal(SHOWCASE_ENTRIES[0]?.id ?? '');
 protected readonly copied=signal('');
 protected readonly filtered=computed(()=>this.entries.filter(e=>(e.name+' '+e.group).toLowerCase().includes(this.query().toLowerCase())));
 protected readonly selected=computed(()=>this.entries.find(e=>e.id===this.selectedId()) ?? this.entries[0]);
 protected readonly tokens=signal(this.readTokens());
 protected readonly roles=['primary','primary-container','secondary','secondary-container','tertiary','tertiary-container','error','error-container','surface','surface-container-lowest','surface-container-low','surface-container','surface-container-high','surface-container-highest','surface-variant','inverse-surface','outline','outline-variant'];
 protected readonly scale=['display-large','display-medium','display-small','headline-large','headline-medium','headline-small','title-large','title-medium','title-small','body-large','body-medium','body-small','label-large','label-medium','label-small'];
 protected readonly families=['Material Icons','Material Icons Outlined','Material Icons Round','Material Icons Sharp'];
 protected readonly iconNames=['home','dashboard','search','settings','person','group','notifications','mail','favorite','star','bookmark','share','add','remove','edit','delete','check','close','check_circle','error','warning','info','help','lock','visibility','visibility_off','calendar_today','schedule','folder','description','attach_file','cloud_upload','download','upload','refresh','sync','filter_list','sort','tune','menu','more_vert','arrow_back','arrow_forward','chevron_left','chevron_right','expand_more','expand_less','open_in_new','link','content_copy','save','print','send','chat','school','menu_book','quiz','lightbulb','psychology','analytics','payments','language','dark_mode','light_mode','palette'];
 protected readonly icons=computed(()=>this.iconNames.filter(n=>n.includes(this.iconQuery().toLowerCase().replace(/ /g,'_'))));
 constructor(){this.sync();}
 protected sync(){const parts=location.hash.replace(/^#\/?/,'').split('/');this.page.set(this.pages.includes(parts[0] ?? '') ? parts[0] ?? 'overview':'overview');if(parts[1])this.selectedId.set(parts[1]);window.scrollTo(0,0);}
 protected inputValue(event:Event){return (event.target as HTMLInputElement).value;}
 protected chooseTheme(id:string){document.body.classList.remove(...this.themes.map(t=>t.id));document.body.classList.add(id);this.theme.set(id);this.tokens.set(this.readTokens());}
 private readTokens(){const s=getComputedStyle(document.body);return {display:s.getPropertyValue('--magic-font-display'),body:s.getPropertyValue('--magic-font-body'),icons:s.getPropertyValue('--magic-icon-font'),radius:s.getPropertyValue('--magic-radius')};}
 protected navigate(page:string){location.hash='/'+page;}
 protected foreground(role:string){return ['primary','secondary','tertiary','error'].some(p=>role.startsWith(p)) ? 'on-'+role : role==='inverse-surface'?'inverse-on-surface':'on-surface';}
 protected async copy(id:string,code:string){await navigator.clipboard.writeText(code);this.copied.set(id);setTimeout(()=>this.copied.set(''),1500);}
}
