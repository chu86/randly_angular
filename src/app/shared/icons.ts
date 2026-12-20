import { EnvironmentProviders, importProvidersFrom } from '@angular/core';
import {
  arrowRight,
  check,
  clipboard,
  dice6,
  gripVertical,
  house,
  link45Deg,
  NgxBootstrapIconsModule,
  pencil,
  personCircle,
  plus,
  search,
  share,
  threeDotsVertical,
  trash,
  x
} from 'ngx-bootstrap-icons';

/** All icons of the app. An icon that is missing here stays empty and logs a warning. */
const icons = {
  arrowRight,
  check,
  clipboard,
  dice6,
  gripVertical,
  house,
  link45Deg,
  pencil,
  personCircle,
  plus,
  search,
  share,
  threeDotsVertical,
  trash,
  x
};

export function provideIcons(): EnvironmentProviders {
  return importProvidersFrom(NgxBootstrapIconsModule.pick(icons));
}
