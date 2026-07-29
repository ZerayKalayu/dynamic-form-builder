import { Routes } from '@angular/router';
import { FormBuilderComponent } from './builder/form-builder.component';

export const routes: Routes = [
  { path: '', component: FormBuilderComponent },
  { path: '**', redirectTo: '' }
];
