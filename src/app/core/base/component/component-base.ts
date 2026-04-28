import { Directive } from '@angular/core';
import { Hub } from '@core/base/hub/hub';

@Directive()
export abstract class ComponentBase extends Hub {}
