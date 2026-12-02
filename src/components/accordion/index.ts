import { defineFxAccordion, defineFxAccordionPanel } from './accordion';
import { FxAccordionHeader, defineFxAccordionHeader } from './accordion-header';

// Reexporta as classes para uso programático (ex.: instanceof, herança).
export { FxAccordion, FxAccordionPanel } from './accordion';
export { FxAccordionHeader } from './accordion-header';

// Auto-registro: basta importar o subpath `@wrrdev/fenix-ui/accordion`
// para que os componentes sejam definidos no CustomElementRegistry.
defineFxAccordion();
defineFxAccordionPanel();
defineFxAccordionHeader();
