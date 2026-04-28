import { Injectable } from '@angular/core';
import { Hub } from '@core/base/hub/hub';

@Injectable()
export abstract class ServiceBase extends Hub {}
