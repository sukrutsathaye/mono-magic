import {publishFacade} from '@angular/compiler';
import {provideZonelessChangeDetection} from '@angular/core';
import {provideNativeDateAdapter} from '@angular/material/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {provideAnimationsAsync} from '@angular/platform-browser/animations/async';
import '../src/theme/styles.scss';
import './styles.css';
import {ShowcaseAppComponent} from './app.component';
// Runtime story templates need the compiler; explicit registration prevents tree-shaking.
publishFacade(globalThis);
bootstrapApplication(ShowcaseAppComponent,{providers:[provideZonelessChangeDetection(),provideAnimationsAsync(),provideNativeDateAdapter()]}).catch((error: unknown) => console.error(error));
