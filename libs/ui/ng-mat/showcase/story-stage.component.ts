import {NgComponentOutlet} from '@angular/common';
import {Component,computed,input,type Type} from '@angular/core';
import type {ShowcaseStory} from './stories';
const hosts = new Map<string,Type<unknown>>();
function hostFor(story: ShowcaseStory): Type<unknown> {
 const cached = hosts.get(story.id); if (cached) return cached;
 class StoryHost {constructor(){Object.assign(this,story.props);}}
 const host = Component({selector:'magic-showcase-story-host',template:story.template,imports:story.imports as Type<unknown>[]})(StoryHost) as Type<unknown>;
 hosts.set(story.id,host); return host;
}
@Component({selector:'magic-showcase-story',imports:[NgComponentOutlet],template:'<ng-container *ngComponentOutlet="host()" />'})
export class StoryStageComponent {readonly story=input.required<ShowcaseStory>(); protected readonly host=computed(() => hostFor(this.story()));}
